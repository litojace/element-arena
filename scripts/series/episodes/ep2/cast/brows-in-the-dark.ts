/**
 * In the dark only eyes are seen, with a pale rim round them; round a brow the
 * same rim makes a pill that is heavier than the eye under it. So the brows
 * are let fade.
 */
import { newCanvas } from "../../../engine/paint";

/** Told apart on a picture this many times smaller. */
const COARSE = 6;
/** An eye is about as tall as it is wide: what is taller than this has its brow
 *  grown onto it by the rims. */
const WITH_A_BROW = 1.15;
/** What is so much smaller than the largest is a brow by itself. */
const SMALL = 0.45;
/** How much of a brow goes. */
const FADES = 0.72;
const SEEN = 40;

type Patch = readonly { x: number; y: number }[];
/** The separate patches of paint on a small picture. */
function patchesOn({ data, width, height }: ImageData): Patch[] {
  const free = Array.from(
      { length: width * height },
      (_, i) => data[4 * i + 3] > SEEN,
    ),
    found: Patch[] = [];
  for (let start = 0; start < free.length; start++) {
    if (!free[start]) continue;
    const cells = [start];
    free[start] = false;
    // (It grows while it is walked through.)
    for (const cell of cells)
      for (const next of [cell - 1, cell + 1, cell - width, cell + width])
        if (free[next]) {
          free[next] = false;
          cells.push(next);
        }
    found.push(
      cells.map((cell) => ({ x: cell % width, y: Math.floor(cell / width) })),
    );
  }
  return found;
}
/** What of a patch is over the round eye at its foot. */
function browOf(patch: Patch) {
  const ys = patch.map(({ y }) => y),
    [top, foot] = [Math.min(...ys), Math.max(...ys)],
    lower = patch.filter(({ y }) => y > (top + foot) / 2).map(({ x }) => x),
    [left, right] = [Math.min(...lower), Math.max(...lower)],
    r = (right - left + 1) / 2;
  if (foot - top + 1 < WITH_A_BROW * 2 * r) return [];
  const middle = { x: (left + right) / 2, y: foot - r * WITH_A_BROW };
  return patch.filter(
    ({ x, y }) =>
      y < middle.y &&
      Math.hypot((x - middle.x) / r, (y - middle.y) / (r * WITH_A_BROW)) > 1,
  );
}
export function softenBrows({ canvas, c }: ReturnType<typeof newCanvas>) {
  const wide = Math.ceil(canvas.width / COARSE),
    high = Math.ceil(canvas.height / COARSE),
    small = newCanvas(wide, high);
  small.c.drawImage(canvas, 0, 0, wide, high);
  const patches = patchesOn(small.c.getImageData(0, 0, wide, high)),
    largest = Math.max(...patches.map((it) => it.length));
  small.c.clearRect(0, 0, wide, high);
  for (const patch of patches)
    for (const { x, y } of patch.length < SMALL * largest
      ? patch
      : browOf(patch))
      small.c.fillRect(x, y, 1, 1);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "destination-out";
  c.globalAlpha = FADES;
  c.drawImage(small.canvas, 0, 0, canvas.width, canvas.height);
  c.restore();
}
