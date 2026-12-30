/**
 * Where a thing touches the floor it is dark right under it: a thin line along
 * its own lowest edge, whatever its shape is just now. Without it feet hang a
 * hair over their soft shadow, and everybody floats (the owner, 30 Dec).
 */
import { CM } from "../../ep2/kitchen/surfaces";
import { newCanvas, type Picture } from "../../../engine/paint";

/** All in champion's heights: what is this much over the lowest spot touches
 *  no more; how far the dark comes out from under it; how soft its edge is. */
const TOUCHES = 0.05,
  COMES_OUT = 0.013,
  SOFT = 0.006;
const DARK = "rgba(9, 6, 26, .85)";
/** Pixels a height: enough for a soft line. */
const DENSE = 200;
/** An outline, not a glow round it. */
const SOLID = 128;

/** A column that touches: down to where, and how much, 0 to 1. */
export interface Sole {
  x: number;
  y: number;
  touches: number;
}
/** The lowest solid pixel of each column, those near the floor. Where that is
 *  nobody tells, it is the lowest of all: right for one who stands, but of one
 *  on all fours a belly hangs or a knee gives, and then its mitts would hang
 *  over a floor that is too low (the owner, 30 Dec). */
export function solesOf(
  { data, width, height }: Pick<ImageData, "data" | "width" | "height">,
  band: number,
  floor?: number,
): Sole[] {
  const lows = Array.from({ length: width }, (_, x) => {
    for (let y = height - 1; y >= 0; y--)
      if (data[(y * width + x) * 4 + 3] > SOLID) return y + 1;
    return -Infinity;
  });
  const lowest = lows.reduce((a, b) => Math.max(a, b), -Infinity);
  if (lowest === -Infinity) return [];
  const ground = floor ?? lowest;
  return lows.flatMap((y, x) => {
    const touches = Math.min(1, 1 - (ground - y) / band);
    return touches > 0 ? [{ x, y, touches }] : [];
  });
}

export interface Contact {
  /** The dark line: a picture itself, in cm, to be laid unturned behind the
   *  thing at the same place. */
  line: Picture;
  /** How far under the picture's (0, 0) its lowest edge is, in heights. */
  lowest: number;
  /** How far under it the floor is, where it was told. */
  floor?: number;
}
type Sheet = ReturnType<typeof newCanvas>;
interface Sheets {
  small: Sheet;
  line: Sheet;
}
/** How far any of it reaches from its (0, 0), in cm. */
const reachOf = ({ x, y, w, h }: Picture) =>
  Math.max(
    ...[x, x + w].flatMap((a) => [y, y + h].map((b) => Math.hypot(a, b))),
  );
const sheetsFor = (art: Picture): Sheets => {
  const size = Math.ceil((2 * reachOf(art) * DENSE) / CM);
  return { small: newCanvas(size, size), line: newCanvas(size, size) };
};
/** Of what is painted anew for every frame: a sheet a frame fills the page's
 *  memory within one shot. */
const kept = new WeakMap<HTMLCanvasElement, Sheets>();
export function contactNow(
  art: Picture,
  turn: number,
  strong: number,
  floor?: number,
) {
  const sheets = kept.get(art.canvas) ?? sheetsFor(art);
  kept.set(art.canvas, sheets);
  return contactUnder(art, turn, strong, sheets, floor);
}
/** For a picture in cm, turned about its (0, 0) by so many degrees. */
export function contactUnder(
  art: Picture,
  turn = 0,
  strong = 1,
  { small, line } = sheetsFor(art),
  /** How far under its (0, 0) the floor is, in heights, if that is told. */
  floor?: number,
): Contact {
  const reach = reachOf(art),
    size = small.canvas.width,
    { x, y, w, h } = art,
    { canvas, c } = line;
  for (const it of [small.c, c]) {
    it.setTransform(1, 0, 0, 1, 0, 0);
    it.globalAlpha = 1;
    it.clearRect(0, 0, size, size);
  }
  small.c.translate(size / 2, size / 2);
  small.c.rotate((turn * Math.PI) / 180);
  small.c.scale(DENSE / CM, DENSE / CM);
  small.c.drawImage(art.canvas, x, y, w, h);
  const soles = solesOf(
    small.c.getImageData(0, 0, size, size),
    TOUCHES * DENSE,
    floor === undefined ? undefined : size / 2 + floor * DENSE,
  );
  small.c.setTransform(1, 0, 0, 1, 0, 0);
  small.c.clearRect(0, 0, size, size);
  small.c.fillStyle = DARK;
  for (const { x: column, y: low, touches } of soles) {
    small.c.globalAlpha = touches * strong;
    small.c.fillRect(column, low - 4, 1, 4 + COMES_OUT * DENSE);
  }
  // (Softened once, all together: column by column takes seconds.)
  c.filter = `blur(${SOFT * DENSE}px)`;
  c.drawImage(small.canvas, 0, 0);
  c.filter = "none";
  const lowest = soles.reduce((low, { y }) => Math.max(low, y), 0);
  return {
    line: { canvas, x: -reach, y: -reach, w: 2 * reach, h: 2 * reach },
    lowest: (lowest - size / 2) / DENSE,
    floor,
  };
}
/** Off the floor its dark line is gone at once. */
export const touching = (up: number) => Math.max(0, 1 - Math.max(0, up) / 0.04);
