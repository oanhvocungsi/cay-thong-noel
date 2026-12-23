-- Bảng xếp hạng kẹo của trò túi mù: mỗi người chơi giữ lượt nhiều kẹo nhất. Tên chỉ lên bảng khi người chơi tự bấm "Ghi tên lên bảng".
-- Trình duyệt KHÔNG đọc ghi thẳng vào bảng, mọi việc đi qua hai hàm bên dưới. Chạy được nhiều lần.
-- Điểm do máy người chơi gửi lên nên người rành máy tính vẫn gửi giả được, ở đây chỉ chặn điểm vô lý (mỗi túi tối đa 30 kẹo).
create table if not exists public.xep_hang_keo (
  id uuid primary key default gen_random_uuid(),
  ten text not null check (char_length(ten) between 1 and 40),
  keo int not null check (keo >= 1),
  so int not null check (so between 1 and 20),
  owner_hash text not null unique,
  hidden boolean not null default false, -- team ẩn bằng tay trong Supabase nếu có tên bậy
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (keo <= so * 30)
);
create index if not exists xep_hang_keo_cao on public.xep_hang_keo (keo desc, updated_at) where not hidden;
alter table public.xep_hang_keo enable row level security;
revoke all on public.xep_hang_keo from anon, authenticated;

-- Mười người đầu bảng. p_keo: số kẹo lượt này, để biết sẽ đứng hạng mấy
create or replace function public.keo_bang(p_keo int default 0) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'top', coalesce((select json_agg(json_build_object('id', t.id, 'ten', t.ten, 'keo', t.keo) order by t.keo desc, t.updated_at)
                     from (select * from public.xep_hang_keo where not hidden order by keo desc, updated_at limit 10) t), '[]'::json),
    'hang', (select count(*) + 1 from public.xep_hang_keo where not hidden and keo >= greatest(p_keo, 1)))
$$;

-- Ghi điểm. Có khóa chủ thì chỉ nâng kỷ lục cũ, chưa có thì thêm dòng mới và trả về khóa (giữ trên máy người chơi)
create or replace function public.keo_ghi(p_ten text, p_keo int, p_so int, p_chu text default null) returns json
language plpgsql security definer set search_path = '' as $$
declare k text := p_chu; r public.xep_hang_keo;
begin
  if p_chu is not null then
    update public.xep_hang_keo set keo = p_keo, so = p_so, updated_at = now() where owner_hash = public._hash(p_chu) and keo < p_keo;
    select * into r from public.xep_hang_keo where owner_hash = public._hash(p_chu);
  end if;
  if r.id is null then
    if (select count(*) from public.xep_hang_keo where created_at > now() - interval '1 hour') >= 600 then raise exception 'keo_nhieu'; end if;
    k := public._key();
    insert into public.xep_hang_keo(ten, keo, so, owner_hash) values (left(btrim(p_ten), 40), p_keo, p_so, public._hash(k)) returning * into r;
  end if;
  return json_build_object('id', r.id, 'chu', k, 'keo', r.keo);
end $$;

revoke all on function public.keo_bang(int), public.keo_ghi(text, int, int, text) from public;
grant execute on function public.keo_bang(int), public.keo_ghi(text, int, int, text) to anon, authenticated;
