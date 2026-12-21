-- Cây thư riêng: mỗi người tự đặt một mã (ví dụ anthy). Ai biết mã thì gửi thư được,
-- chỉ chủ cây (giữ mã chủ trên máy) mới đọc được. Chạy sau file 20261221000000_cay_thu.sql, chạy lại nhiều lần cũng được.

alter table public.trees add column if not exists ma text;
create unique index if not exists trees_ma on public.trees (ma) where ma is not null;

-- Mã: 3 đến 16 ký tự, chữ thường không dấu, số và dấu gạch, không chứa từ tục
create or replace function public._ma_hop_le(p text) returns boolean language sql immutable set search_path = '' as $$
  select p ~ '^[a-z0-9]([a-z0-9-]{1,14})[a-z0-9]$'
    and p !~ '(dmm|dcm|vcl|vkl|clm|fuck|shit|porn)'
$$;
revoke all on function public._ma_hop_le(text) from public, anon, authenticated;

-- Mã còn trống không. Trả về tên chủ cây nếu đã có người dùng
create or replace function public.cay_co(p_ma text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('hop_le', public._ma_hop_le(lower(p_ma)), 'ten', (select to_name from public.trees where ma = lower(p_ma)))
$$;

-- Đặt cây cho chính mình. Trả về mã chủ, máy người chơi giữ để đọc thư
create or replace function public.cay_dat(p_ma text, p_ten text) returns json
language plpgsql security definer set search_path = '' as $$
declare m text := lower(btrim(p_ma)); o text := public._key();
begin
  if not public._ma_hop_le(m) then raise exception 'ma_sai'; end if;
  if exists (select 1 from public.trees where ma = m) then raise exception 'ma_trung'; end if;
  insert into public.trees(to_name, ma, read_hash, write_hash, owner_hash)
  values (btrim(p_ten), m, public._hash(public._key()), public._hash(public._key()), public._hash(o));
  return json_build_object('ma', m, 'chu', o);
end $$;

-- Gửi thư tới cây theo mã
create or replace function public.cay_gui(p_ma text, p_from text, p_message text, p_audio boolean default false, p_type text default '')
returns json language plpgsql security definer set search_path = '' as $$
declare t uuid; who text; put json;
begin
  select id, to_name into t, who from public.trees where ma = lower(btrim(p_ma));
  if t is null then raise exception 'khong_co_cay'; end if;
  put := public._put(t, p_from, p_message, p_audio, p_type);
  return json_build_object('to', who, 'audio', put->>'audio');
end $$;

-- Chủ cây đọc thư của mình
create or replace function public.cay_xem(p_chu text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('ma', tr.ma, 'to', tr.to_name, 'letters', coalesce((
    select json_agg(json_build_object('id', l.id, 'from', l.from_name, 'message', l.message, 'audio', l.audio_path, 'at', l.created_at) order by l.created_at)
    from public.letters l where l.tree_id = tr.id and not l.hidden), '[]'::json))
  from public.trees tr where tr.owner_hash = public._hash(p_chu)
$$;

revoke all on function public.cay_co(text), public.cay_dat(text, text), public.cay_gui(text, text, text, boolean, text), public.cay_xem(text) from public;
grant execute on function public.cay_co(text), public.cay_dat(text, text), public.cay_gui(text, text, text, boolean, text), public.cay_xem(text) to anon, authenticated;
