/**
 * What only a modeled den's drawing needs (docs/lobby-dens.md, "Dens modeled
 * in Blender"). It is not in kit.ts because the story's pictures and trails
 * are painted with that file: any change there asks for all of them again.
 */
import { clock, n } from "../kit";

/**
 * A thing that stands on the floor in a modeled picture: nothing drawn, only
 * the room it takes, so the tests still see that the party stands clear of it.
 */
export const standsIn = (x: number, y: number, w: number, h: number) =>
  `<rect class="den-prop" x="${x}" y="${y}" width="${w}" height="${h}" fill="none"/>`;

/**
 * A wall clock's three hands and their pin, for a face that is modeled: the
 * drawn clock's own, without its face before them and the shine after them.
 */
export function clockHands(x: number, y: number, r: number) {
  const drawn = clock(x, y, r);
  const from = drawn.indexOf('<g class="den-hand');
  const to = drawn.lastIndexOf("<path");
  if (from < 0 || to < from)
    throw new Error("clockHands: kit.ts clock() no longer ends in its hands");
  return drawn.slice(from, to);
}

/** The modeled rooms' eye line: the sides of whatever lies on the floor run to
 * the point on it at the drawing's middle (scripts/den-blender/room.py). */
const EYE_ROW = 369;

/** A flat mat with straight sides: from row `far` to row `near`, and `rx` to
 * each side of its middle at row `y`. */
export interface FlatMat {
  x: number;
  y: number;
  rx: number;
  far: number;
  near: number;
}

/** Such a mat's outline, a path's `d`. */
export function matOutline(mat: FlatMat): string {
  const corner = (side: number, row: number) =>
    `${n(mat.x + (side * mat.rx * (row - EYE_ROW)) / (mat.y - EYE_ROW))} ${row}`;
  return `M${corner(-1, mat.far)}L${corner(1, mat.far)}L${corner(1, mat.near)}L${corner(-1, mat.near)}Z`;
}
