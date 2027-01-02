/**
 * A long list that draws only the pieces in sight (and a few past each
 * edge): 220 titles are 220 badges and painted names. Heights are known
 * before drawing, so nothing is measured while it scrolls.
 */
export interface Piece {
  height: number;
  html: () => string;
}
const EXTRA = 3;
export function windowList(
  box: HTMLElement,
  pieces: readonly Piece[],
  gap: number,
  drawn: (piece: HTMLElement) => void,
) {
  const tops: number[] = [];
  let tall = 0;
  for (const p of pieces) {
    tops.push(tall);
    tall += p.height + gap;
  }
  const sheet = document.createElement("div");
  sheet.className = "tl-sheet";
  sheet.style.height = `${tall}px`;
  box.replaceChildren(sheet);
  const live = new Map<number, HTMLElement>();
  let high = box.clientHeight;
  const draw = () => {
    const from = box.scrollTop,
      to = from + high;
    let first = tops.findIndex((top, i) => top + pieces[i].height > from);
    if (first < 0) first = 0;
    let last = first;
    while (last + 1 < tops.length && tops[last + 1] < to) last++;
    first = Math.max(0, first - EXTRA);
    last = Math.min(pieces.length - 1, last + EXTRA);
    for (const [i, el] of live)
      if (i < first || i > last) {
        el.remove();
        live.delete(i);
      }
    for (let i = first; i <= last; i++) {
      if (live.has(i)) continue;
      const el = document.createElement("div");
      el.className = "tl-piece";
      el.style.cssText = `top:${tops[i]}px;height:${pieces[i].height}px`;
      el.innerHTML = pieces[i].html();
      sheet.append(el);
      live.set(i, el);
      drawn(el);
    }
  };
  draw();
  box.addEventListener("scroll", draw, { passive: true });
  new ResizeObserver(() => {
    high = box.clientHeight;
    draw();
  }).observe(box);
  return { live, tall };
}
