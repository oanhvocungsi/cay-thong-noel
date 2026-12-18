// Độ cười: miệng rộng ra hoặc há ra so với lúc mặt bình thường, tính theo khoảng cách hai mắt nên không phụ thuộc đứng gần hay xa
export function smile(f, aspect) { const d = (a, b) => Math.hypot((a.x - b.x) * aspect, a.y - b.y), eye = d(f.e1, f.e2) || 1; return { wide: d(f.m1, f.m2) / eye, open: d(f.up, f.dn) / eye }; }
export const laugh = (now, base) => Math.max((now.wide / base.wide - 1) / 0.17, (now.open - base.open) / 0.2); // từ 1 trở lên là đang cười
