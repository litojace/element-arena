/** How dark and how large the shadows in a picture are, whatever throws them:
 *  measured on their own paintings. */
import type { Place } from "./lens";
import { CM, type Surface } from "./surfaces";

export interface SeenShadow {
  whose: string;
  /** Its darkest spot, 0 to 1. */
  dark: number;
  /** In cm. */
  wide: number;
  deep: number;
  /** Its middle in the room. */
  at: Place;
}
/** One painting lies under many: measured once. */
const known = new WeakMap<HTMLCanvasElement, number>();
function darkest(art: HTMLCanvasElement) {
  const before = known.get(art);
  if (before !== undefined) return before;
  const { data } = art
    .getContext("2d")!
    .getImageData(0, 0, art.width, art.height);
  let most = 0;
  for (let i = 3; i < data.length; i += 4) most = Math.max(most, data[i]);
  known.set(art, most / 255);
  return most / 255;
}
const apart = (a: Place, b: Place) => Math.hypot(a.x - b.x, a.y - b.y) * CM;

/** None of what has no size or no color. */
export const shadowsSeen = (
  whose: string,
  surfaces: readonly Surface[],
): SeenShadow[] =>
  surfaces.flatMap(({ art, corners: [backLeft, backRight, front], opaque }) => {
    const wide = apart(backLeft, backRight),
      deep = apart(backRight, front);
    if (wide <= 0 || deep <= 0 || !art.width || !art.height) return [];
    const dark = darkest(art) * (opaque ?? 1);
    if (dark <= 0) return [];
    return [
      {
        ...{ whose, dark, wide, deep },
        at: {
          x: (backLeft.x + front.x) / 2,
          y: (backLeft.y + front.y) / 2,
          up: backLeft.up,
        },
      },
    ];
  });
