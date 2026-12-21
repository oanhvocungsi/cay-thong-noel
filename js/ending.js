// Cảnh kết: làng tuyết theo giờ trên máy người xem kèm câu chào. Khuya thì cả làng tắt đèn, chỉ còn nhà gần nhất sáng
import { Village } from './village.js';
import { greet } from './loi.js';
import { el, button } from './story.js';
import { pixelRatio } from './quality.js';

const LIGHT = { sang: () => 0.06, trua: () => 0.04, chieu: () => 0.1, toi: () => 1, khuya: i => (i === 0 ? 1 : 0.04) };
export function ending(name, actions, hour = new Date().getHours()) {
  const { scene, text } = greet(hour, name), box = el('section', `post-panel ending ${scene}`), c = el('canvas'), tint = el('i', 'tint');
  c.setAttribute('aria-hidden', 'true'); tint.setAttribute('aria-hidden', 'true');
  const h = el('h2', '', text); h.tabIndex = -1;
  const row = el('div', 'post-actions'); row.append(...actions.map(([label, f, cls]) => button(label, f, cls)));
  box.append(c, tint, h, row);
  const draw = () => {
    const w = innerWidth, H = innerHeight, d = pixelRatio(w, H, devicePixelRatio); c.width = w * d; c.height = H * d;
    const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); new Village(w, H, d).draw(x, 0, LIGHT[scene]);
  };
  requestAnimationFrame(draw); addEventListener('resize', () => box.isConnected && draw());
  return box;
}
