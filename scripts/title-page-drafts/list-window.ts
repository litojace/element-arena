/**
 * A long list that draws the pieces in sight first and the rest a few at a
 * time while the phone is idle: 220 titles are 220 badges and painted names,
 * and drawing them all at once holds the screen. A piece once drawn stays, so
 * scrolling back costs nothing. Heights are known before drawing, so the
 * scroll bar is right from the start and nothing is measured while it moves.
 */
export interface Piece {
  height: number;
  html: () => string;
}
/** Any insertion restyles the page whatever its size (the sheet's `:has()`
 *  rules), so pieces go in by the pageful, and the rest only at rest. */
const PAGE = 20,
  REST = 250,
  FIRST = 9;

export function windowList(
  box: HTMLElement,
  pieces: readonly Piece[],
  gap: number,
  drawn: (pieces: HTMLElement[]) => void,
  /** For list-cost.spec.ts: every piece at once. */
  all = false,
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
  const waiting = new Set(pieces.keys());
  const draw = (which: Iterable<number>) => {
    const fresh: HTMLElement[] = [];
    for (const i of which) {
      if (!waiting.delete(i)) continue;
      const el = document.createElement("div");
      el.className = "tl-piece";
      el.style.cssText = `top:${tops[i]}px;height:${pieces[i].height}px`;
      el.innerHTML = pieces[i].html();
      fresh.push(el);
    }
    if (!fresh.length) return;
    sheet.append(...fresh);
    drawn(fresh);
  };
  let high = box.clientHeight;
  /** What is in sight, and when some of it is missing, a page beyond. */
  const wanted = () => {
    const from = box.scrollTop;
    const first = Math.max(
      0,
      tops.findIndex((top, i) => top + pieces[i].height > from),
    );
    let last = first;
    while (last + 1 < tops.length && tops[last + 1] < from + high) last++;
    let missing = false;
    for (let i = first; i <= last; i++) missing ||= waiting.has(i);
    if (!missing) return [];
    const up = waiting.has(first) && !waiting.has(last);
    return range(up ? last - PAGE : first, up ? last : first + PAGE);
  };
  const range = (from: number, to: number) => {
    const out: number[] = [];
    for (let i = Math.max(0, from); i <= Math.min(pieces.length - 1, to); i++)
      out.push(i);
    return out;
  };
  let timer = 0;
  const rest = () => {
    clearTimeout(timer);
    if (!sheet.isConnected || !waiting.size) return;
    timer = window.setTimeout(() => {
      draw([...waiting].slice(0, PAGE));
      rest();
    }, REST);
  };
  draw(all ? [...waiting] : range(0, FIRST));
  box.addEventListener(
    "scroll",
    () => {
      draw(wanted());
      rest();
    },
    { passive: true },
  );
  new ResizeObserver(() => {
    high = box.clientHeight;
    draw(wanted());
  }).observe(box);
  rest();
}
