-- Cây thư: nhiều người gửi thư cho một người. Trình duyệt KHÔNG đọc ghi thẳng vào bảng,
-- mọi việc đi qua các hàm bên dưới, có kiểm tra mã. Chạy được nhiều lần.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.trees (
  id uuid primary key default gen_random_uuid(),
  to_name text not null check (char_length(to_name) between 1 and 80),
  read_hash text not null unique,
  write_hash text not null unique,
  owner_hash text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees(id) on delete cascade,
  from_name text not null check (char_length(from_name) between 1 and 80),
  message text not null check (char_length(message) between 1 and 300),
  audio_path text unique,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists letters_tree on public.letters(tree_id, created_at);

alter table public.trees enable row level security;
alter table public.letters enable row level security;
revoke all on public.trees, public.letters from anon, authenticated;

-- Mã ngẫu nhiên 24 ký tự, chỉ lưu bản băm
create or replace function public._key() returns text language sql volatile set search_path = '' as $$
  select translate(encode(extensions.gen_random_bytes(18), 'base64'), '+/', '-_')
$$;
create or replace function public._hash(k text) returns text language sql immutable set search_path = '' as $$
  select encode(extensions.digest(coalesce(k, ''), 'sha256'), 'hex')
$$;
revoke all on function public._key(), public._hash(text) from public, anon, authenticated;

-- Thêm thư vào cây đã có. Trả về đường dẫn file giọng nói nếu xin thu âm
create or replace function public._put(t uuid, p_from text, p_message text, p_audio boolean, p_type text) returns json
language plpgsql security definer set search_path = '' as $$
declare n int; path text; ext text; lid uuid;
begin
  select count(*) into n from public.letters where tree_id = t;
  if n >= 30 then raise exception 'cay_day'; end if;
  if p_audio then
    ext := case when p_type like 'audio/mp4%' then 'm4a' when p_type like 'audio/ogg%' then 'ogg' when p_type like 'audio/mpeg%' then 'mp3' else 'webm' end;
    path := t::text || '/' || public._key() || '.' || ext;
  end if;
  insert into public.letters(tree_id, from_name, message, audio_path)
  values (t, btrim(p_from), btrim(p_message), path) returning id into lid;
  return json_build_object('letter', lid, 'audio', path);
end $$;
revoke all on function public._put(uuid, text, text, boolean, text) from public, anon, authenticated;

-- Tạo cây cho một người nhận, kèm lá thư đầu tiên
create or replace function public.cay_tao(p_to text, p_from text, p_message text, p_audio boolean default false, p_type text default '')
returns json language plpgsql security definer set search_path = '' as $$
declare r text := public._key(); w text := public._key(); o text := public._key(); t uuid; put json;
begin
  insert into public.trees(to_name, read_hash, write_hash, owner_hash)
  values (btrim(p_to), public._hash(r), public._hash(w), public._hash(o)) returning id into t;
  put := public._put(t, p_from, p_message, p_audio, p_type);
  return json_build_object('doc', r, 'viet', w, 'chu', o, 'audio', put->>'audio');
end $$;

-- Viết thêm thư bằng mã viết. Người có mã viết không đọc được thư người khác
create or replace function public.cay_viet(p_viet text, p_from text, p_message text, p_audio boolean default false, p_type text default '')
returns json language plpgsql security definer set search_path = '' as $$
declare t uuid; who text; put json;
begin
  select id, to_name into t, who from public.trees where write_hash = public._hash(p_viet);
  if t is null then raise exception 'sai_ma'; end if;
  put := public._put(t, p_from, p_message, p_audio, p_type);
  return json_build_object('to', who, 'audio', put->>'audio');
end $$;

-- Tên người nhận khi mở link viết chung
create or replace function public.cay_ten(p_viet text) returns text
language sql stable security definer set search_path = '' as $$
  select to_name from public.trees where write_hash = public._hash(p_viet)
$$;

-- Đọc thư bằng mã đọc (link tặng)
create or replace function public.cay_doc(p_doc text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare t uuid; who text;
begin
  select id, to_name into t, who from public.trees where read_hash = public._hash(p_doc);
  if t is null then return null; end if;
  return json_build_object('to', who, 'letters', coalesce((
    select json_agg(json_build_object('id', id, 'from', from_name, 'message', message, 'audio', audio_path, 'at', created_at) order by created_at)
    from public.letters where tree_id = t and not hidden), '[]'::json));
end $$;

-- Chủ cây xem tên người gửi (không xem nội dung) và ẩn thư spam
create or replace function public.cay_chu(p_chu text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('to', tr.to_name, 'letters', coalesce((
    select json_agg(json_build_object('id', l.id, 'from', l.from_name, 'hidden', l.hidden, 'at', l.created_at) order by l.created_at)
    from public.letters l where l.tree_id = tr.id), '[]'::json))
  from public.trees tr where tr.owner_hash = public._hash(p_chu)
$$;
create or replace function public.cay_an(p_chu text, p_letter uuid, p_hidden boolean default true) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.letters l set hidden = p_hidden from public.trees tr
  where l.id = p_letter and l.tree_id = tr.id and tr.owner_hash = public._hash(p_chu);
  return found;
end $$;

revoke all on function public.cay_tao(text, text, text, boolean, text), public.cay_viet(text, text, text, boolean, text),
  public.cay_ten(text), public.cay_doc(text), public.cay_chu(text), public.cay_an(text, uuid, boolean) from public;
grant execute on function public.cay_tao(text, text, text, boolean, text), public.cay_viet(text, text, text, boolean, text),
  public.cay_ten(text), public.cay_doc(text), public.cay_chu(text), public.cay_an(text, uuid, boolean) to anon, authenticated;

-- Giọng nói: kho công khai nhưng tên file ngẫu nhiên, không liệt kê được.
-- Chỉ tải lên đúng đường dẫn vừa được cấp, trong 15 phút, mỗi file tối đa 500 KB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('giong-noi', 'giong-noi', true, 512000, array['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/aac', 'audio/x-m4a'])
on conflict (id) do update set public = true, file_size_limit = 512000, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.duoc_tai(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.letters where audio_path = p_name and created_at > now() - interval '15 minutes')
$$;
revoke all on function public.duoc_tai(text) from public;
grant execute on function public.duoc_tai(text) to anon, authenticated;

drop policy if exists "tai giong noi" on storage.objects;
create policy "tai giong noi" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'giong-noi' and public.duoc_tai(name));
