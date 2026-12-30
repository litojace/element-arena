/** How the things of a frame lie: each corner of each, in the set's units, and
 *  how far a box is turned and its lid up, for check-seams.mts. */
import type { Point } from "./arms";
import { FRAME, isInPicture, type View } from "./camera";
import type { LaidThing } from "./laid-things";
import type { Stand } from "./measure-stands";

const DEGREES = 180 / Math.PI;
/** Things have no face. */
const NO_FACE = { facing: "one way" };
/** A spot of the picture, in the set's units under that lens. */
const inSet = ({ x, y }: Point, view: View | undefined): Point =>
  view
    ? {
        x: (x - FRAME.width / 2) / view.zoom + view.x,
        y: (y - FRAME.height / 2) / view.zoom + view.y,
      }
    : { x, y };
const middleOf = (corners: readonly Point[]): Point => ({
  x: corners.reduce((sum, { x }) => sum + x, 0) / corners.length,
  y: corners.reduce((sum, { y }) => sum + y, 0) / corners.length,
});
/** Is any of it in the picture? (One larger than the picture is, too.) */
const shows = (corners: readonly Point[]) => {
  const xs = corners.map(({ x }) => x),
    ys = corners.map(({ y }) => y);
  return (
    corners.some(isInPicture) ||
    (Math.min(...xs) < FRAME.width &&
      Math.max(...xs) > 0 &&
      Math.min(...ys) < FRAME.height &&
      Math.max(...ys) > 0)
  );
};

export function measureThings(
  laid: readonly LaidThing[],
  view: View | undefined,
): Stand[] {
  const times = new Map<string, number>();
  return laid.flatMap(({ name, corners, lid }) => {
    if (!shows(corners)) return [];
    // (Two of a kind are told apart by which is put down first.)
    const nth = (times.get(name) ?? 0) + 1;
    times.set(name, nth);
    const its = { who: nth > 1 ? `${name} ${nth}` : name, ...NO_FACE },
      [a, b] = corners,
      middle = inSet(middleOf(corners), view);
    return [
      {
        ...{ ...its, spot: "middle", ...middle },
        turn: Math.atan2(b.y - a.y, b.x - a.x) * DEGREES,
      },
      ...corners.map((corner, i) => ({
        ...{ ...its, spot: `corner ${i + 1}`, ...inSet(corner, view) },
      })),
      ...(lid === undefined
        ? []
        : [{ ...its, spot: "lid", ...middle, turn: lid }]),
    ];
  });
}
