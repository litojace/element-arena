/** Shadopus while it hides: a flat black lump of ink, and arms that come out
 *  of its dark, so that none starts from nothing. In the pen's own units. */
import { INK_COLORS } from "../../../props/ink-colors";
import { drawArm, type Arm } from "../../../props/ink-eye";

export interface Lump {
  /** Its middle, and what it sits on. */
  x: number;
  foot: number;
  half: number;
  tall: number;
  /** Over 1 its foot runs out thin, below 1 it stands up round. */
  runsOut: number;
}
const DARK = INK_COLORS.accent;

/** Round on top, running out where it sits: how high it is at a share of its
 *  half width from its middle, and the other way about. */
const ROUND = 2.2;
const highAt = (k: number, runsOut: number) =>
  Math.pow(1 - Math.pow(Math.abs(k), ROUND), runsOut);
const wideAt = (high: number, runsOut: number) =>
  Math.pow(1 - Math.pow(high, 1 / runsOut), 1 / ROUND);
/** Half its width `up` over its foot. */
export function halfAt({ half, tall, runsOut }: Lump, up: number) {
  if (up < 0 || up > tall)
    throw new Error(`Ink lump: ${up} up, but it is ${tall} tall`);
  return half * wideAt(up / tall, runsOut);
}
/** Uneven, as ink is. */
function lumpShape({ x, foot, half, tall, runsOut }: Lump): Path2D {
  const path = new Path2D(),
    steps = 90;
  for (let i = 0; i <= steps; i++) {
    const k = (i / steps) * 2 - 1,
      dome = highAt(k, runsOut),
      uneven = 1 + 0.045 * Math.sin(k * 7 + 1) + 0.03 * Math.sin(k * 13);
    path.lineTo(x + k * half, foot - tall * dome * uneven);
  }
  path.quadraticCurveTo(x, foot + tall * 0.1, x - half, foot);
  path.closePath();
  return path;
}
export function drawLump(c: CanvasRenderingContext2D, lump: Lump) {
  const { x, foot, half, tall } = lump,
    shape = lumpShape(lump);
  c.save();
  c.fillStyle = DARK;
  c.fill(shape);
  c.clip(shape);
  // A thin cool light over its back: it is wet, and it has a round top.
  const wet = c.createRadialGradient(
    ...([x - half * 0.3, foot - tall * 0.95, 0] as const),
    ...([x - half * 0.3, foot - tall * 0.95, half * 0.8] as const),
  );
  wet.addColorStop(0, `${INK_COLORS.mid}8c`);
  wet.addColorStop(1, `${INK_COLORS.mid}00`);
  c.fillStyle = wet;
  c.fillRect(x - half, foot - tall * 1.2, half * 2, tall * 1.4);
  c.restore();
}
/** Dark again round where an arm goes into the lump. */
export function sinkInLump(
  c: CanvasRenderingContext2D,
  [x, y]: readonly [number, number],
  reach: number,
) {
  const dark = c.createRadialGradient(x, y, 0, x, y, reach);
  dark.addColorStop(0, DARK);
  dark.addColorStop(0.45, DARK);
  dark.addColorStop(1, `${DARK}00`);
  c.fillStyle = dark;
  c.fillRect(x - reach, y - reach, reach * 2, reach * 2);
}
/** An arm that goes into the lump with its root. */
export function drawArmOfLump(
  c: CanvasRenderingContext2D,
  arm: Arm,
  t: number,
) {
  drawArm(c, arm, 1, t);
  sinkInLump(c, arm.root, arm.thick * 1.5);
}
