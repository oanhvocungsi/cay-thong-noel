-- Mưa ảnh: người chơi chia sẻ một tấm ảnh chụp trong hành trình kèm vài lời, ảnh rơi xuống ở cảnh kết cho người sau xem.
-- Trình duyệt KHÔNG đọc ghi thẳng vào bảng, mọi việc đi qua các hàm bên dưới. Chạy được nhiều lần.

create table if not exists public.mua_anh (
  id uuid primary key default gen_random_uuid(),
  ten text not null check (char_length(ten) between 1 and 40),
  loi text not null default '' check (char_length(loi) <= 80),
  path text not null unique,
  owner_hash text not null,
  team boolean not null default false,   -- ảnh của team làm web, luôn rơi trước
  hidden boolean not null default false, -- chủ ảnh tự xóa, hoặc team ẩn bằng tay trong Supabase
  tim int not null default 0,
  xem int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists mua_anh_moi on public.mua_anh (team desc, created_at desc) where not hidden;
alter table public.mua_anh enable row level security;
revoke all on public.mua_anh from anon, authenticated;

-- Gửi ảnh: cấp đường dẫn để tải ảnh lên và khóa chủ (giữ trên máy người gửi để xóa ảnh, xem số người đã xem)
create or replace function public.anh_gui(p_ten text, p_loi text, p_type text) returns json
language plpgsql security definer set search_path = '' as $$
declare k text := public._key(); p text; aid uuid;
begin
  if (select count(*) from public.mua_anh where created_at > now() - interval '1 hour') >= 200 then raise exception 'anh_nhieu'; end if;
  p := public._key() || case when p_type = 'image/webp' then '.webp' else '.jpg' end;
  insert into public.mua_anh(ten, loi, path, owner_hash)
  values (left(btrim(p_ten), 40), left(btrim(coalesce(p_loi, '')), 80), p, public._hash(k)) returning id into aid;
  return json_build_object('id', aid, 'path', p, 'chu', k);
end $$;

-- Danh sách ảnh để rơi: ảnh team trước, rồi ảnh mới nhất. Chỉ ảnh đã tải lên xong
create or replace function public.anh_ds() returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('id', a.id, 'ten', a.ten, 'loi', a.loi, 'path', a.path, 'team', a.team, 'tim', a.tim) order by a.team desc, a.created_at desc), '[]'::json)
  from (select * from public.mua_anh a where not a.hidden
          and exists (select 1 from storage.objects o where o.bucket_id = 'mua-anh' and o.name = a.path)
        order by a.team desc, a.created_at desc limit 60) a
$$;

create or replace function public.anh_tim(p_id uuid) returns int
language sql security definer set search_path = '' as $$
  update public.mua_anh set tim = tim + 1 where id = p_id and not hidden returning tim
$$;

-- Đếm người đã thấy ảnh rơi, mỗi lượt xem gửi một lần, tối đa 12 ảnh
create or replace function public.anh_xem(p_ids uuid[]) returns void
language sql security definer set search_path = '' as $$
  update public.mua_anh set xem = xem + 1 where id = any(p_ids[1:12]) and not hidden
$$;

-- Người gửi hỏi ảnh của mình đã được bao nhiêu người xem, bao nhiêu tim
create or replace function public.anh_cua_toi(p_chu text[]) returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('id', id, 'xem', xem, 'tim', tim, 'hidden', hidden)), '[]'::json)
  from public.mua_anh where owner_hash in (select public._hash(k) from unnest(p_chu[1:10]) k)
$$;

create or replace function public.anh_xoa(p_chu text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.mua_anh set hidden = true where owner_hash = public._hash(p_chu);
  return found;
end $$;

revoke all on function public.anh_gui(text, text, text), public.anh_ds(), public.anh_tim(uuid), public.anh_xem(uuid[]), public.anh_cua_toi(text[]), public.anh_xoa(text) from public;
grant execute on function public.anh_gui(text, text, text), public.anh_ds(), public.anh_tim(uuid), public.anh_xem(uuid[]), public.anh_cua_toi(text[]), public.anh_xoa(text) to anon, authenticated;

-- Kho ảnh công khai nhưng tên file ngẫu nhiên. Chỉ tải lên đúng đường dẫn vừa được cấp, trong 15 phút, mỗi ảnh tối đa 200 KB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mua-anh', 'mua-anh', true, 204800, array['image/webp', 'image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 204800, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.duoc_tai_anh(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.mua_anh where path = p_name and created_at > now() - interval '15 minutes')
$$;
revoke all on function public.duoc_tai_anh(text) from public;
grant execute on function public.duoc_tai_anh(text) to anon, authenticated;

drop policy if exists "tai mua anh" on storage.objects;
create policy "tai mua anh" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'mua-anh' and public.duoc_tai_anh(name));
