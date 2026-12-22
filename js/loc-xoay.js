// Chạm hộp quà ở cuối dây ảnh: mọi tấm ảnh bung khỏi dây, xoáy như lốc vào giữa màn hình rồi màn hình tối đi
export function locXoay(cards, box, { calm, sound }) {
  const den = document.createElement('div'); den.className = 'loc-xoay'; box.append(den); if (calm) { den.classList.add('toi'); return Promise.resolve(den); }
  const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, to = Math.min(W, H); sound.whirl(2.4);
  const runs = cards.map((card, i) => {
    const r = card.getBoundingClientRect(), n = card.cloneNode(true), a = card.querySelector('canvas'), b = n.querySelector('canvas'); if (a) { b.width = a.width; b.height = a.height; b.getContext('2d').drawImage(a, 0, 0); } // bản sao của canvas vốn trống
    n.removeAttribute('tabindex'); n.style.cssText = `width:${r.width}px;--a:0deg`; den.append(n); card.style.visibility = 'hidden';
    const x0 = r.left + r.width / 2, y0 = Math.max(-H * 0.4, Math.min(H * 1.4, r.top + r.height / 2)), g0 = Math.atan2(y0 - cy, x0 - cx), d0 = Math.hypot(x0 - cx, y0 - cy), ring = to * (0.30 + 0.07 * (i % 3)), want = i / cards.length * Math.PI * 2, keys = [];
    for (let k = 0; k <= 40; k++) { // nửa đầu gom thành vòng, nửa sau quay nhanh dần và hút vào tâm
      const u = k / 40, gom = Math.min(1, u / 0.35), e = gom * gom * (3 - 2 * gom), hut = Math.max(0, (u - 0.5) / 0.5), q = d0 + (ring - d0) * e, g = g0 + ((want - g0 + Math.PI * 5) % (Math.PI * 2) - Math.PI) * e + Math.PI * 7 * u * u, rr = q * (1 - hut ** 2.2);
      keys.push({ transform: `translate(${cx + Math.cos(g) * rr - r.width / 2}px, ${cy + Math.sin(g) * rr * 0.82 - r.height / 2}px) rotate(${(g - g0) * 40}deg) scale(${(1 - 0.35 * e) * (1 - 0.94 * hut ** 1.6)})`, opacity: u > 0.96 ? 0 : 1 });
    }
    return n.animate(keys, { duration: 2600, delay: i * 35, fill: 'both', easing: 'linear' }).finished;
  });
  requestAnimationFrame(() => den.classList.add('toi')); return Promise.allSettled(runs).then(() => { den.replaceChildren(); return den; });
}
