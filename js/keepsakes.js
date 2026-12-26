// Chỉ mã hóa để truyền trong URL. Bất cứ ai có liên kết đều đọc được.
export const limits = { name: 80, message: 1000, wish: 120 };
const PREFIX = '#thu=', MAX = 4096;
const fits = (s, n) => typeof s === 'string' && s.trim().length && [...s].length <= n;
function valid(a) {
  return Array.isArray(a) && a.length === 3 && fits(a[0], limits.name)
    && fits(a[1], 300) && fits(a[2], limits.name); // link #thu= kiểu cũ giữ mức 300, thư mới nằm trên máy chủ
}

export function encodeMail(to, message, from) {
  const data = [to, message, from];
  if (!valid(data)) return null;
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const token = btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  const fragment = PREFIX + token;
  return fragment.length <= MAX ? fragment : null;
}

export function decodeMail(hash) {
  if (typeof hash !== 'string' || hash.length > MAX || !hash.startsWith(PREFIX)) return null;
  const token = hash.slice(PREFIX.length);
  if (!/^[a-zA-Z0-9_-]+$/.test(token)) return null;
  try {
    const binary = atob(token.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!valid(data) || encodeMail(...data) !== hash) return null;
    const [to, message, from] = data;
    return { to, message, from };
  } catch { return null; }
}

// Lấy mốc ngày địa phương, không để giờ UTC hay việc chuyển giờ làm lệch một ngày.
export function unlocked(date = new Date()) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.min(9, Math.max(0, (day - Date.UTC(2026, 11, 24)) / 86400000 + 1));
}

export function getLocal(key) {
  try { return localStorage.getItem('hanh-trinh:' + key) || ''; } catch { return ''; }
}
export function setLocal(key, value) {
  try { localStorage.setItem('hanh-trinh:' + key, value); return true; } catch { return false; }
}
