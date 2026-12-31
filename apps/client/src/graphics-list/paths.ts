import { arcSegments } from "./arc-segments";
import type { LayerList } from "./command-list";
import { COMMAND } from "./commands";

/**
 * The paths Phaser 3.90's Graphics writes into its list of commands, the same
 * shapes with less work: an effect writes thousands of points a frame.
 */

const roundTables = new Map<number, Float64Array>();
/** cos and sin of each of `n` points round a circle, worked out once per n. */
export function roundTable(n: number) {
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
 * fillPoints and strokePoints as one `command` with all its points, where
 * Phaser writes a command for each: a list that is read faster too.
 */
export function pointsPath(
  buffer: LayerList,
  command: typeof COMMAND.FILL_POINTS | typeof COMMAND.STROKE_POINTS,
  points: readonly { x: number; y: number }[],
  closeShape = false,
  closePath = false,
  endIndex = points.length,
) {
  const first = points[0],
    // Phaser begins at the first point whatever the end is.
    count = Math.max(1, endIndex);
  buffer.push(command, closeShape ? count + 1 : count, closePath ? 1 : 0);
  buffer.push(first.x, first.y);
  for (let i = 1; i < count; i++) buffer.push(points[i].x, points[i].y);
  if (closeShape) buffer.push(first.x, first.y);
}
