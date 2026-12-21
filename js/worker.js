import { createDetector } from './detector.js';
const fail = e => { postMessage({ failed: String(e?.message || e) }); }, ready = createDetector(true, (what, kind) => postMessage({ ready: what, kind }));
ready.then(d => d.all).catch(fail);
onmessage = async ({ data: { what, image, faces } }) => {
  let out = { what }; // bộ nhận diện nạp hỏng thì báo lỗi và vẫn trả ảnh về bộ nhớ, không treo im lặng
  try { const d = await ready; if (faces) return void await d.faces(faces); Object.assign(out, d.run(what, image)); } catch (e) { out.error = String(e?.message || e); } finally { image?.close(); }
  if (!faces) postMessage(out);
};
