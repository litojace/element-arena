// Fits rectangles on as small a sheet as it can: each into the free space it
// leaves least of, holes included, in whichever of a few orders and widths
// comes out smallest.
export interface Size {
  w: number;
  h: number;
}
export interface Place {
  x: number;
  y: number;
}
/** Widths are tried this far apart (px). */
const STEP = 64;
/**
 * Every picture starts on a multiple of this, so the sheet comes apart into
 * whole pixels at three quarters and at half its size too (kit/sheet-size.ts).
 */
const GRID = 4;
const onGrid = (px: number) => Math.ceil(px / GRID) * GRID;
interface Box extends Size, Place {}

const ORDERS: ((a: Size, b: Size) => number)[] = [
  (a, b) => b.h - a.h || b.w - a.w,
  (a, b) => b.w - a.w || b.h - a.h,
  (a, b) => b.w * b.h - a.w * a.h,
  (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h),
  (a, b) => b.w + b.h - a.w - a.h,
];
const holds = (a: Box, b: Box) =>
  a.x <= b.x && a.y <= b.y && a.x + a.w >= b.x + b.w && a.y + a.h >= b.y + b.h;
/** What is left of `free` round `taken`: up to four boxes that may overlap. */
function cutOut(free: Box, taken: Box): Box[] {
  const right = free.x + free.w,
    foot = free.y + free.h,
    end = taken.x + taken.w,
    under = taken.y + taken.h;
  if (taken.x >= right || end <= free.x || taken.y >= foot || under <= free.y)
    return [free];
  return [
    { ...free, w: taken.x - free.x },
    { ...free, x: end, w: right - end },
    { ...free, h: taken.y - free.y },
    { ...free, y: under, h: foot - under },
  ].filter((b) => b.w > 0 && b.h > 0);
}
/** Lays them in this order; where each went, by its number in `sizes`. */
function lay(sizes: readonly Size[], order: readonly number[], width: number) {
  const places: Place[] = [];
  let free: Box[] = [{ x: 0, y: 0, w: width, h: 1e6 }],
    height = 0;
  for (const i of order) {
    const { w, h } = sizes[i];
    let best: Box | undefined,
      score = [Infinity, Infinity];
    for (const f of free) {
      if (f.w < w || f.h < h) continue;
      // As little taller as may be, then as snug across as may be.
      const now = [Math.max(height, f.y + h), Math.min(f.w - w, f.h - h)];
      if (now[0] < score[0] || (now[0] === score[0] && now[1] < score[1]))
        [best, score] = [f, now];
    }
    if (!best) throw Error(`${w}x${h} finds no room`);
    const taken = { x: best.x, y: best.y, w, h };
    places[i] = { x: taken.x, y: taken.y };
    height = Math.max(height, taken.y + h);
    const cut = free.flatMap((f) => cutOut(f, taken));
    free = cut.filter(
      (a, m) =>
        !cut.some((b, n) => n !== m && holds(b, a) && (n < m || !holds(a, b))),
    );
  }
  return { places, height };
}
/** Each order tried on a sheet this wide; the shortest it came to. */
const packOn = (width: number, sizes: readonly Size[]) =>
  ORDERS.map((by) =>
    lay(
      sizes,
      sizes.map((_, i) => i).sort((a, b) => by(sizes[a], sizes[b]) || a - b),
      width,
    ),
  ).reduce((a, b) => (b.height < a.height ? b : a));
/**
 * Where each of `sizes` goes, `gap` px clear of the others and of the edges, on
 * the smallest sheet no more than `most` px wide or tall.
 */
export function pack(sizes: readonly Size[], most: number, gap: number) {
  const padded = sizes.map(({ w, h }) => ({
      w: onGrid(w + gap),
      h: onGrid(h + gap),
    })),
    edge = onGrid(gap),
    needs = Math.max(...padded.map((s) => s.w)) + edge;
  if (needs > most) throw Error(`${needs} px across is over a sheet's ${most}`);
  let best: { places: Place[]; width: number; height: number } | undefined;
  for (let width = most; width >= needs; width -= STEP) {
    const { places, height } = packOn(width - edge, padded),
      now = { places, width, height: height + edge };
    if (now.height > most) continue;
    if (!best || width * now.height < best.width * best.height) best = now;
  }
  if (!best) throw Error(`${sizes.length} pictures do not fit ${most}x${most}`);
  return {
    ...best,
    places: best.places.map(({ x, y }) => ({ x: x + edge, y: y + edge })),
  };
}
