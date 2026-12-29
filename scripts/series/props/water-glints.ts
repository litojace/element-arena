/** The light on moving water: thin streaks that come up on a ripple, drift a
 *  little with it and are gone. */
import { rng } from "../../../apps/client/src/story/comic/scenery/paint/brush";

/** A stretch of water, and how long a streak on it is. */
export interface Glinting {
  at: { x: number; y: number; w: number; h: number };
  /** Its share of the width there, nearer to us (at its foot) and farther. */
  long: { far: number; near: number };
  many: number;
  /** Red, green, blue. */
  color: string;
  strong: number;
  seed: number;
}
/** Each lasts so long, in seconds; and drifts so many of its lengths. */
const LASTS = { least: 1.3, more: 1.1 } as const,
  DRIFTS = 0.35;

export function drawWaterGlints(
  c: CanvasRenderingContext2D,
  t: number,
  { at, long, many, color, strong, seed }: Glinting,
) {
  const luck = rng(seed);
  for (let i = 0; i < many; i++) {
    const [across, down, size, late] = [luck(), luck(), luck(), luck()],
      lasts = LASTS.least + LASTS.more * luck(),
      k = (t / lasts + late) % 1;
    const wide = (long.far + (long.near - long.far) * down) * (0.5 + size),
      x = at.x + across * at.w + (k - 0.5) * DRIFTS * wide,
      y = at.y + down * at.h;
    c.fillStyle = `rgba(${color},${strong * Math.sin(k * Math.PI) ** 2})`;
    // Pointed at both ends, as a ripple's lit face is.
    const high = Math.max(0.5, wide * 0.06),
      sag = (luck() - 0.5) * high * 2;
    c.beginPath();
    c.moveTo(x - wide / 2, y);
    c.quadraticCurveTo(x, y - high * 1.4 + sag, x + wide / 2, y);
    c.quadraticCurveTo(x, y + high * 1.4 + sag, x - wide / 2, y);
    c.fill();
  }
}
