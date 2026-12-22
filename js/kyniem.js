// Lưu ảnh đã chụp, mũ và điểm trò chơi ngay trên máy người chơi (IndexedDB), để lần sau mở lại xem dây ảnh.
// Không gửi đi đâu. Chỉ giữ lượt chơi gần nhất
const mo = () => new Promise((ok, no) => {
  const r = indexedDB.open('hanh-trinh', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('ky-niem');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function chay(kieu, f) {
  const db = await mo();
  return new Promise((ok, no) => {
    const t = db.transaction('ky-niem', kieu), q = f(t.objectStore('ky-niem'));
    t.oncomplete = () => { db.close(); ok(q.result); };
    t.onerror = t.onabort = () => { db.close(); no(t.error); };
  });
}
const jpg = c => new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85));

export async function giu({ name, hat, stats, shots }) {
  const list = await Promise.all(shots.slice(0, 8).map(async s => ({ blob: await jpg(s.c), label: s.label, smile: s.smile, mat: s.mat || null })));
  return chay('readwrite', s => s.put({ name, hat, stats: JSON.parse(JSON.stringify(stats || {})), shots: list.filter(x => x.blob), at: Date.now() }, 'cuoi'));
}
export async function lay() {
  const r = await chay('readonly', s => s.get('cuoi')); if (!r) return null;
  r.shots = await Promise.all(r.shots.map(async x => {
    const b = await createImageBitmap(x.blob), c = document.createElement('canvas');
    c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); b.close();
    return { c, label: x.label, smile: x.smile, mat: x.mat };
  }));
  return r;
}
