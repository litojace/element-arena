/** How far a limb's edge is out past the body it grows from, and what coat that
 *  body has there: read off its own picture, so it holds for every body and
 *  every turn of it. */
import type { Point } from "../engine/arms";
import { newCanvas } from "../engine/paint";
import type { Draw } from "../engine/within";

/** It looks for the body so far from each point, in such steps. */
const LOOK = { far: 6, step: 0.5 } as const;
/** So near its edge is its line. */
const IN_ITS_LINE = 4;
/** So far in past its edge its coat is looked for: the lightest there, for its
 *  own line can go the same way a good bit. */
const COAT = { from: 2, to: 9, step: 1 } as const;

export interface Beside {
  /** How far each point is out past that body. */
  out: number[];
  /** Its coat beside those at its edge or past it, if any are. */
  coat?: string;
}
/** The coat among what those points found, if any did. Not their mean: some
 *  find nothing but its line, and would darken it. */
export function coatOf(found: readonly ArrayLike<number>[]) {
  const coat = [...found].sort((a, b) => a[1] - b[1])[
    Math.floor(found.length * 0.75)
  ];
  return coat && `rgb(${coat[0]},${coat[1]},${coat[2]})`;
}
/** How far each of those points is from that body, straight back along `way`:
 *  0 in it, and no more than LOOK.far. `unit` is how long one of their own is
 *  in the view `c` has; `from` is where they are counted from. */
export function besideBody(
  c: CanvasRenderingContext2D,
  drawsBody: Draw,
  points: readonly Point[],
  { from, unit, way }: { from: Point; unit: number; way: Point },
): Beside {
  const view = c.getTransform(),
    onPicture = (at: Point, back: number) =>
      view.transformPoint({
        x: from.x + (at.x - way.x * back) * unit,
        y: from.y + (at.y - way.y * back) * unit,
      }),
    all = points.flatMap((at) => [
      onPicture(at, -IN_ITS_LINE),
      onPicture(at, LOOK.far + COAT.to),
    ]),
    left = Math.floor(Math.min(...all.map(({ x }) => x))) - 1,
    top = Math.floor(Math.min(...all.map(({ y }) => y))) - 1,
    wide = Math.ceil(Math.max(...all.map(({ x }) => x))) + 2 - left,
    high = Math.ceil(Math.max(...all.map(({ y }) => y))) + 2 - top,
    sheet = newCanvas(wide, high);
  sheet.c.translate(-left, -top);
  sheet.c.transform(view.a, view.b, view.c, view.d, view.e, view.f);
  drawsBody(sheet.c);
  const { data } = sheet.c.getImageData(0, 0, wide, high),
    pixelAt = ({ x, y }: Point) => {
      const i = (Math.round(y - top) * wide + Math.round(x - left)) * 4;
      return data.subarray(i, i + 4);
    },
    hasPaint = (at: Point) => pixelAt(at)[3] > 127,
    coatAt = (at: Point, back: number) => {
      let lightest = pixelAt(onPicture(at, back + COAT.from));
      for (let n = COAT.from + COAT.step; n <= COAT.to; n += COAT.step) {
        const it = pixelAt(onPicture(at, back + n));
        if (it[1] > lightest[1]) lightest = it;
      }
      return lightest;
    },
    coats: Uint8ClampedArray[] = [];
  const out = points.map((at) => {
    let back = 0;
    while (back < LOOK.far && !hasPaint(onPicture(at, back))) back += LOOK.step;
    // (Out past it, or so near its edge that its line may lie there.)
    if (back < LOOK.far && !hasPaint(onPicture(at, -IN_ITS_LINE)))
      coats.push(coatAt(at, back));
    return back;
  });
  return { out, coat: coatOf(coats) };
}
