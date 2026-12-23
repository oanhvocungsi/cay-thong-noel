// Mỗi bộ nhận diện (mặt, tay) một luồng phụ riêng, tên luồng (self.name) là phần việc của nó
import { createDetector } from './detector.js';
const fail = e => { postMessage({ failed: String(e?.message || e) }); }, ready = createDetector(true, (what, kind) => postMessage({ ready: what, kind }), self.name);
ready.then(d => d.all).catch(fail);
onmessage = async ({ data: { what, image, view, most } }) => {
  let out = { what, view }; // bộ nhận diện nạp hỏng thì báo lỗi và vẫn trả ảnh về bộ nhớ, không treo im lặng
  try { const d = await ready; if (most) return void await d.most(what, most); Object.assign(out, d.run(what, image)); } catch (e) { out.error = String(e?.message || e); } finally { image?.close(); }
  if (!most) postMessage(out);
};
