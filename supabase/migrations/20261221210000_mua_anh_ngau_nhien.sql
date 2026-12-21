-- Mưa ảnh ngẫu nhiên: mỗi người xem thấy một bộ ảnh khác nhau.
-- Ảnh team luôn rơi trước (tối đa 10). Phần còn lại bốc ngẫu nhiên từ toàn bộ ảnh, tối đa 40 tấm;
-- ảnh nhiều tim và ảnh gửi trong 2 ngày gần đây có cơ hội cao hơn một chút (bốc ngẫu nhiên có trọng số).
create or replace function public.anh_ds() returns json
language sql volatile security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('id', a.id, 'ten', a.ten, 'loi', a.loi, 'path', a.path, 'team', a.team, 'tim', a.tim) order by a.team desc, a.k), '[]'::json)
  from (
    (select a.*, 0::float8 as k from public.mua_anh a
       where a.team and not a.hidden and exists (select 1 from storage.objects o where o.bucket_id = 'mua-anh' and o.name = a.path)
       order by a.created_at desc limit 10)
    union all
    (select * from (
       select a.*, -ln(1 - random()) / (1 + least(a.tim, 50) * 0.2 + case when a.created_at > now() - interval '2 days' then 1 else 0 end) as k
       from public.mua_anh a
       where not a.team and not a.hidden and exists (select 1 from storage.objects o where o.bucket_id = 'mua-anh' and o.name = a.path)
     ) r order by r.k limit 40)
  ) a
$$;
revoke all on function public.anh_ds() from public;
grant execute on function public.anh_ds() to anon, authenticated;
