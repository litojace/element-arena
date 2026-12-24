/**
 * How wide the edge of a cut-out is: from where it is clear to where it is
 * solid and stays so. A pen line's edge is a pixel or two; a glow, or a second
 * outline off the first, is many. Pure: no page, no canvas.
 */

/** A picture's alpha, row by row, 0 to 255. */
export interface AlphaMap {
  alpha: ArrayLike<number>;
  width: number;
  height: number;
}
interface Point {
  x: number;
  y: number;
}

const CLEAR = 8;
const SOLID = 245;
/** How deep solid is a body, of the picture's width: deeper than any outline.
 *  Less is a line with a gap behind it. */
const BODY = 0.04;
/** Px walked in at each step. */
const STEP = 0.25;
/** The ways in that are tried: this far to each side of the row. */
const SLANTS = Array.from({ length: 29 }, (_, i) => ((i - 14) * Math.PI) / 36);

/** The alpha at a point between pixels, from the four round it. */
function alphaAt({ alpha, width, height }: AlphaMap, { x, y }: Point) {
  const left = Math.floor(x),
    top = Math.floor(y);
  let sum = 0;
  for (const [px, py] of [
    [left, top],
    [left + 1, top],
    [left, top + 1],
    [left + 1, top + 1],
  ]) {
    if (px < 0 || py < 0 || px >= width || py >= height) continue;
    sum +=
      alpha[py * width + px] * (1 - Math.abs(x - px)) * (1 - Math.abs(y - py));
  }
  return sum;
}

/** Px from `from`, walking at `angle`, to what is solid for `depth` px on;
 *  Infinity if nothing near is. */
function toSolid(map: AlphaMap, from: Point, angle: number, depth: number) {
  const longest = map.width / 4;
  let solidFrom: number | undefined;
  for (let d = 0; d <= longest; d += STEP) {
    const p = {
      x: from.x + Math.cos(angle) * d,
      y: from.y + Math.sin(angle) * d,
    };
    if (alphaAt(map, p) < SOLID) solidFrom = undefined;
    else if (d - (solidFrom ??= d) >= depth) return solidFrom;
  }
  return Infinity;
}
const toBody = (map: AlphaMap, from: Point, angle: number) =>
  toSolid(map, from, angle, BODY * map.width);

/** Where row `y` first leaves the clear, from its left (1) or right (-1). */
function outermost({ alpha, width }: AlphaMap, y: number, way: 1 | -1): Point {
  let x = way > 0 ? 0 : width - 1;
  while (x >= 0 && x < width && alpha[y * width + x] < CLEAR) x += way;
  if (x < 0 || x >= width) throw new Error(`edge-width: row ${y} is clear`);
  return { x, y };
}

/** The edge's width read along its row: longer than it is where it slants. */
export const widthAlongRow = (map: AlphaMap, y: number, way: 1 | -1) =>
  toBody(map, outermost(map, y, way), way > 0 ? 0 : Math.PI);

/**
 * The edge's width straight across it, at any slant. Straight across is the
 * shortest way to anything solid; the body is looked for along that way only,
 * for a slanted walk could go along a thin outline and take it for one.
 */
export function widthAcross(map: AlphaMap, y: number, way: 1 | -1) {
  const from = outermost(map, y, way);
  const row = way > 0 ? 0 : Math.PI;
  const ways = SLANTS.map((slant) => ({
    angle: row + slant,
    far: toSolid(map, from, row + slant, 0),
  }));
  const across = ways.reduce((a, b) => (b.far < a.far ? b : a));
  return toBody(map, from, across.angle);
}
