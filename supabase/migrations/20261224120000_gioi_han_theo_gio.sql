-- Chặn tạo hàng loạt: đếm theo giờ, chung cho mọi người. Mức đặt cao hơn hẳn một buổi trưa đông khách
-- Thư kèm giọng nói tối đa 500 KB mỗi file nên đếm riêng, chặt hơn thư chữ
create index if not exists trees_luc on public.trees (created_at);
create index if not exists letters_luc on public.letters (created_at);

create or replace function public._gioi_han_cay() returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.trees where created_at > now() - interval '1 hour') >= 600 then raise exception 'cay_nhieu'; end if;
end $$;
revoke execute on function public._gioi_han_cay() from public, anon, authenticated;

create or replace function public._put(t uuid, p_from text, p_message text, p_audio boolean, p_type text) returns json
language plpgsql security definer set search_path = '' as $$
declare n int; path text; ext text; lid uuid;
begin
  select count(*) into n from public.letters where tree_id = t;
  if n >= 30 then raise exception 'cay_day'; end if;
  if (select count(*) from public.letters where created_at > now() - interval '1 hour') >= 900 then raise exception 'thu_nhieu'; end if;
  if p_audio then
    if (select count(*) from public.letters where audio_path is not null and created_at > now() - interval '1 hour') >= 200 then raise exception 'thu_nhieu'; end if;
    ext := case when p_type like 'audio/mp4%' then 'm4a' when p_type like 'audio/ogg%' then 'ogg' when p_type like 'audio/mpeg%' then 'mp3' else 'webm' end;
    path := t::text || '/' || public._key() || '.' || ext;
  end if;
  insert into public.letters(tree_id, from_name, message, audio_path)
  values (t, btrim(p_from), btrim(p_message), path) returning id into lid;
  return json_build_object('letter', lid, 'audio', path);
end $$;

create or replace function public.cay_tao(p_to text, p_from text, p_message text, p_audio boolean default false, p_type text default '') returns json
language plpgsql security definer set search_path = '' as $$
declare r text := public._key(); w text := public._key(); o text := public._key(); t uuid; put json;
begin
  perform public._gioi_han_cay();
  insert into public.trees(to_name, read_hash, write_hash, owner_hash)
  values (btrim(p_to), public._hash(r), public._hash(w), public._hash(o)) returning id into t;
  put := public._put(t, p_from, p_message, p_audio, p_type);
  return json_build_object('doc', r, 'viet', w, 'chu', o, 'audio', put->>'audio');
end $$;

create or replace function public.cay_dat(p_ma text, p_ten text) returns json
language plpgsql security definer set search_path = '' as $$
declare m text := lower(btrim(p_ma)); o text := public._key();
begin
  if not public._ma_hop_le(m) then raise exception 'ma_sai'; end if;
  if exists (select 1 from public.trees where ma = m) then raise exception 'ma_trung'; end if;
  perform public._gioi_han_cay();
  insert into public.trees(to_name, ma, read_hash, write_hash, owner_hash)
  values (btrim(p_ten), m, public._hash(public._key()), public._hash(public._key()), public._hash(o));
  return json_build_object('ma', m, 'chu', o);
end $$;

-- Mưa ảnh: nới từ 200 lên 600 ảnh mỗi giờ
create or replace function public.anh_gui(p_ten text, p_loi text, p_type text) returns json
language plpgsql security definer set search_path = '' as $$
declare k text := public._key(); p text; aid uuid;
begin
  if (select count(*) from public.mua_anh where created_at > now() - interval '1 hour') >= 600 then raise exception 'anh_nhieu'; end if;
  p := public._key() || case when p_type = 'image/webp' then '.webp' else '.jpg' end;
  insert into public.mua_anh(ten, loi, path, owner_hash)
  values (left(btrim(p_ten), 40), left(btrim(coalesce(p_loi, '')), 80), p, public._hash(k)) returning id into aid;
  return json_build_object('id', aid, 'path', p, 'chu', k);
end $$;
