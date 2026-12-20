import { GHI_CHU } from '../noi-dung.js';

export function notesFor(stats) {
  const { tui, lyBach, nut, quy, chung, chua } = stats;
  const matches = [
    tui?.mat != null, lyBach === 'nguyen', lyBach === 'do',
    Number.isFinite(nut), quy === false, chung === false, chua >= 3, tui?.keo > 0
  ];
  const notes = GHI_CHU.filter((_, i) => matches[i]).slice(0, 3);
  if (!notes.length) return [GHI_CHU.at(-1)];
  return notes.map(s => s.replace('{số kẹo}', tui?.keo));
}
