// Where each cell of a boss's pieces goes on its page, so the page is as small
// as can be: a page's size is the memory it takes on the phone.
interface Size {
  w: number;
  h: number;
}
interface Box extends Size {
  x: number;
  y: number;
}
export interface Packed {
  /** Each cell's top left corner, in the order they came in. */
  spots: { x: number; y: number }[];
  width: number;
  height: number;
}

/** What goes first. No one order packs every boss best. */
const ORDERS: ((a: Size, b: Size) => number)[] = [
  (a, b) => b.h - a.h || b.w - a.w,
  (a, b) => b.w * b.h - a.w * a.h,
  (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h),
  (a, b) => b.w + b.h - (a.w + a.h),
];

const holds = (out: Box, inner: Box) =>
  inner.x >= out.x &&
  inner.y >= out.y &&
  inner.x + inner.w <= out.x + out.w &&
  inner.y + inner.h <= out.y + out.h;

/** What is left of a free box once `used` is taken: the full strips round it. */
function leftOf(free: Box, used: Box): Box[] {
  const right = free.x + free.w,
    bottom = free.y + free.h,
    usedRight = used.x + used.w,
    usedBottom = used.y + used.h;
  if (
    used.x >= right ||
    usedRight <= free.x ||
    used.y >= bottom ||
    usedBottom <= free.y
  )
    return [free];
  const left: Box[] = [];
  if (used.x > free.x) left.push({ ...free, w: used.x - free.x });
  if (usedRight < right)
    left.push({ ...free, x: usedRight, w: right - usedRight });
  if (used.y > free.y) left.push({ ...free, h: used.y - free.y });
  if (usedBottom < bottom)
    left.push({ ...free, y: usedBottom, h: bottom - usedBottom });
  return left;
}

/** One order's packing: each cell as high up as it fits, then in the snuggest free box. */
function packIn(order: number[], cells: Size[], width: number): Packed {
  const spots = cells.map(() => ({ x: 0, y: 0 }));
  let free: Box[] = [{ x: 0, y: 0, w: width, h: Infinity }],
    height = 0;
  for (const i of order) {
    const { w, h } = cells[i];
    let at: Box | undefined,
      foot = Infinity,
      slack = Infinity;
    for (const box of free) {
      if (box.w < w || box.h < h) continue;
      const spare = Math.min(box.w - w, box.h - h);
      if (box.y + h < foot || (box.y + h === foot && spare < slack)) {
        at = box;
        foot = box.y + h;
        slack = spare;
      }
    }
    if (!at) throw Error(`a boss's cell ${w} px wide is wider than its page`);
    const used = { x: at.x, y: at.y, w, h };
    spots[i] = { x: used.x, y: used.y };
    height = Math.max(height, foot);
    const left = free.flatMap((box) => leftOf(box, used));
    free = left.filter(
      (box, n) =>
        !left.some(
          (other, m) =>
            n !== m && holds(other, box) && (m < n || !holds(box, other)),
        ),
    );
  }
  return { spots, width, height };
}

/** The smallest page, of these widths, that takes every cell, none over another. */
export function pack(cells: Size[], widths: number[]): Packed {
  const pages = widths.flatMap((width) =>
    ORDERS.map((before) =>
      packIn(
        cells.map((_, i) => i).sort((a, b) => before(cells[a], cells[b])),
        cells,
        width,
      ),
    ),
  );
  return pages.reduce((best, next) =>
    next.width * next.height < best.width * best.height ? next : best,
  );
}
