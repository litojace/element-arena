import { arcSegments } from "./arc-segments";
import { COMMAND } from "./commands";

/**
 * The paths Phaser 3.90's Graphics writes into its list of commands, the same
 * commands with less work: an effect writes thousands of points a frame.
 */

/** cos and sin of each of `n` points round a circle, worked out once per n. */
const roundTables = new Map<number, Float64Array>();
function roundTable(n: number) {
  let table = roundTables.get(n);
  if (!table) {
    table = new Float64Array(n * 2);
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2;
      table[i * 2] = Math.cos(angle);
      table[i * 2 + 1] = Math.sin(angle);
    }
    roundTables.set(n, table);
  }
  return table;
}

/** Points Phaser gives an ellipse of any size. */
const ELLIPSE_POINTS = 32;
/**
 * Screen pixels to a unit of the world at the sharpest: 3.8 on a 2x tablet
 * followed close (follow-camera.ts, focusZoom), 3.2 on a 2560 px 2x monitor.
 */
export const MOST_SCALE = 4;
/** Points for an ellipse nobody chose a number for: fewer for a small one. */
export const ellipsePoints = (width: number, height: number) =>
  Math.min(
    ELLIPSE_POINTS,
    arcSegments((MOST_SCALE * Math.max(Math.abs(width), Math.abs(height))) / 2),
  );

/**
 * The path of fillEllipse and strokeEllipse: `smoothness` points round the
 * ellipse, closed by a line back to the first, without a new Ellipse and a
 * new point object per point on every call.
 */
export function ellipsePath(
  buffer: number[],
  x: number,
  y: number,
  width: number,
  height: number,
  smoothness: number,
) {
  const hw = width / 2,
    hh = height / 2;
  buffer.push(COMMAND.BEGIN_PATH, COMMAND.MOVE_TO, x + hw, y);
  const round = roundTable(smoothness);
  for (let i = 1; i < smoothness; i++)
    buffer.push(
      COMMAND.LINE_TO,
      x + hw * round[i * 2],
      y + hh * round[i * 2 + 1],
    );
  buffer.push(COMMAND.LINE_TO, x + hw, y);
}

/**
 * The path of fillPoints and strokePoints, written straight into the list
 * instead of through one call for each point.
 */
export function pointsPath(
  buffer: number[],
  points: readonly { x: number; y: number }[],
  closeShape = false,
  closePath = false,
  endIndex = points.length,
) {
  const first = points[0];
  buffer.push(COMMAND.BEGIN_PATH, COMMAND.MOVE_TO, first.x, first.y);
  for (let i = 1; i < endIndex; i++)
    buffer.push(COMMAND.LINE_TO, points[i].x, points[i].y);
  if (closeShape) buffer.push(COMMAND.LINE_TO, first.x, first.y);
  if (closePath) buffer.push(COMMAND.CLOSE_PATH);
}
