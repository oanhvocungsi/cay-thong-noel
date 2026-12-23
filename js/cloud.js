// Cây thư trên Supabase. Trong code chỉ có khóa công khai, mọi việc đi qua hàm có kiểm tra mã (xem supabase/migrations)
import { getLocal, setLocal } from './keepsakes.js';
import { splitNames } from './names.js';

export const SUPABASE = 'https://ritzrogufoztmfzwuybo.supabase.co';
const KHOA = 'sb_publishable_EoCQCXdaWOADS2JIe5HQ6A_uPe5AONj';

async function call(path, init = {}, ms = 9000) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), ms);
  try {
    const r = await fetch(SUPABASE + path, { ...init, headers: { apikey: KHOA, ...init.headers }, signal: stop.signal });
    const body = await r.text(), data = body ? JSON.parse(body) : null;
    if (!r.ok) throw Object.assign(new Error(data?.message || 'HTTP ' + r.status), { code: data?.message, status: r.status });
    return data;
  } finally { clearTimeout(timer); }
}
const rpc = (fn, args, ms) => call('/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(args) }, ms);
const kind = blob => (blob?.type || '').split(';')[0];

export const taoCay = (to, from, message, audio) => rpc('cay_tao', { p_to: to, p_from: from, p_message: message, p_audio: !!audio, p_type: kind(audio) });
export const vietThem = (viet, from, message, audio) => rpc('cay_viet', { p_viet: viet, p_from: from, p_message: message, p_audio: !!audio, p_type: kind(audio) });
export const tenCay = viet => rpc('cay_ten', { p_viet: viet });
// Cây thư riêng theo mã tự đặt
export const coCay = ma => rpc('cay_co', { p_ma: ma });
export const datCay = (ma, ten) => rpc('cay_dat', { p_ma: ma, p_ten: ten }, 5000); // người xem đang chờ ở nút bấm, không bắt chờ lâu
export const guiThu = (ma, from, message, audio) => rpc('cay_gui', { p_ma: ma, p_from: from, p_message: message, p_audio: !!audio, p_type: kind(audio) });
export const xemCay = chu => rpc('cay_xem', { p_chu: chu });
export const docCay = doc => rpc('cay_doc', { p_doc: doc });
export const taiGiong = (path, blob) => call('/storage/v1/object/giong-noi/' + path, { method: 'POST', headers: { 'Content-Type': kind(blob) || 'audio/webm' }, body: blob }, 20000);
export const nghe = path => `${SUPABASE}/storage/v1/object/public/giong-noi/${path}`;
// Mưa ảnh: ảnh người chơi chia sẻ, rơi xuống ở cảnh kết cho người sau xem
export const anhDs = () => rpc('anh_ds', {}, 6000);
export const anhGui = (ten, loi, blob) => rpc('anh_gui', { p_ten: ten, p_loi: loi, p_type: kind(blob) });
export const anhTai = (path, blob) => call('/storage/v1/object/mua-anh/' + path, { method: 'POST', headers: { 'Content-Type': kind(blob) }, body: blob }, 20000);
export const anhTim = id => rpc('anh_tim', { p_id: id });
export const anhXem = ids => rpc('anh_xem', { p_ids: ids });
export const anhCuaToi = keys => rpc('anh_cua_toi', { p_chu: keys });
export const anhXoa = chu => rpc('anh_xoa', { p_chu: chu });
export const anhUrl = path => `${SUPABASE}/storage/v1/object/public/mua-anh/${path}`;
// Ảnh mình đã gửi: giữ khóa chủ trên máy để xóa ảnh và xem số người đã thấy
export const anhCuaMinh = {
  list: () => list('anh-cua-toi'),
  add: o => add('anh-cua-toi', o, x => x.id === o.id, 10),
  drop: id => setLocal('anh-cua-toi', JSON.stringify(list('anh-cua-toi').filter(x => x.id !== id))),
  timRoi: () => new Set(list('anh-tim')),
  tha: id => add('anh-tim', id, x => x === id, 200)
};

// Bảng xếp hạng kẹo ở trò túi mù. Mỗi tên trên máy này giữ một khóa chủ để nâng kỷ lục của chính mình
export const keoBang = keo => rpc('keo_bang', { p_keo: keo || 0 }, 6000);
export const keoGhi = (ten, keo, so, chu) => rpc('keo_ghi', { p_ten: ten, p_keo: keo, p_so: so, p_chu: chu || null });
export const keoCuaMinh = { tim: ten => list('keo-cua-toi').find(x => x.ten === ten), giu: o => add('keo-cua-toi', o, x => x.ten === o.ten) };

// Link sau dấu #, không gửi lên máy chủ GitHub: #cay=mã đọc để tặng, #viet=mã viết để rủ bạn bè viết chung
export const link = (k, v) => location.origin + location.pathname + '#' + k + '=' + v;
// #gui=mã cây để viết thư cho người đó, #chu=mã chủ để mở cây của mình trên máy khác
export function readHash(hash) {
  const m = /^#(cay|viet|chu)=([A-Za-z0-9_-]{16,64})$/.exec(hash || '') || /^#(gui)=([a-z0-9-]{3,16})$/.exec((hash || '').toLowerCase());
  return m ? { kind: m[1], key: m[2] } : null;
}
export const myTree = () => { try { return JSON.parse(getLocal('cay-toi') || 'null'); } catch { return null; } };
export const setMyTree = t => { for (const c of [myTree(), t]) if (c?.ma) add('cay-may', c, x => x.ma === c.ma); setLocal('cay-toi', JSON.stringify(t)); };
// Cây dành cho tên đang nhập: chơi một mình thì dùng cây cá nhân đã có trên máy, chơi nhóm thì mỗi nhóm một mã chung
export const treeOf = ten => { const nhom = splitNames(ten).length > 1; return [...list('cay-may'), myTree()].findLast(t => t?.ma && (nhom ? t.ten === ten : splitNames(t.ten || '').length === 1)) || null; };

// Hộp thư lưu trên máy: các cây mình được tặng, thư kiểu link cũ (#thu=), những thư đã đọc, các cây mình tạo
const list = k => { try { const v = JSON.parse(getLocal(k) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const add = (k, item, same, max = 30) => { const all = list(k).filter(x => !same(x)); all.push(item); setLocal(k, JSON.stringify(all.slice(-max))); };
export const inbox = {
  trees: () => list('cay'),
  addTree: doc => add('cay', doc, x => x === doc),
  old: () => list('thu-cu'),
  addOld: m => add('thu-cu', m, x => x.to === m.to && x.from === m.from && x.message === m.message),
  seen: () => new Set(list('da-doc')),
  markSeen: ids => setLocal('da-doc', JSON.stringify([...new Set([...list('da-doc'), ...ids])].slice(-300))),
  addOwned: o => add('cay-cua-toi', o, x => x.chu === o.chu)
};

// Gom thư của mọi cây đã nhận. Mạng lỗi thì vẫn trả thư kiểu cũ và báo failed
export async function allLetters() {
  const letters = inbox.old().map((m, i) => ({ id: 'cu-' + i + '-' + [...m.message].length, from: m.from, message: m.message, to: m.to }));
  const mine = myTree(), got = await Promise.allSettled([...inbox.trees().map(docCay), ...(mine?.chu ? [xemCay(mine.chu)] : [])]);
  for (const r of got) if (r.status === 'fulfilled' && r.value) for (const l of r.value.letters) letters.push({ ...l, to: r.value.to });
  return { letters, failed: got.some(r => r.status === 'rejected') };
}
