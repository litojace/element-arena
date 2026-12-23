// The soft shade on the floor under a boss that stands or floats over it:
// dark to half way out, then thinning out to nothing, so it shows round the
// feet that stand on it. It is one small picture, laid where today's flat
// oval is, a little larger.
import type { PieceSpec } from "./atlas";
import { radial, type Stops } from "./brush";
import { alpha, smooth } from "./color";

/** Today's oval under a boss: how far below its spot, its size and strength. */
export interface FloorShade {
  y: number;
  w: number;
  h: number;
  alpha: number;
}
const PIECE = "shade";
/** The size it is painted at. */
const W = 160,
  H = 40;
/** How far out it keeps its full dark, as a share of the way to its rim. */
const HOLD = 0.5;
/** Soft, it needs a darker middle to weigh what the flat oval does. */
const DARKER = 1.4;
/** The new feet are stouter than today's: it reaches this much further out,
 *  and lies this much nearer to us, so it shows round them. */
const WIDER = 1.1,
  DEEPER = 1.25,
  NEARER = 5;
/** Below everything else in a rig that sorts its images. */
const LOWEST = -1000;

/** From the middle to the rim: full dark out to `hold`, then thinning out. */
export const falloff = (color: string, strong: number, hold = HOLD): Stops =>
  Array.from({ length: 13 }, (_, i) => [
    i / 12,
    alpha(color, strong * (1 - smooth(hold, 1, i / 12))),
  ]);

/** An oval, `w` by `h`, dark out to `hold` and nothing at its rim. */
export const softOval = (
  name: string,
  color: string,
  w: number,
  h: number,
  q: number,
  strong = 1,
  hold = 0.1,
): PieceSpec => ({
  name,
  box: [-w / 2 - 4, -h / 2 - 4, w / 2 + 4, h / 2 + 4],
  q,
  paint(ctx) {
    ctx.scale(w / 2, h / 2);
    ctx.fillStyle = radial(
      ctx,
      { x: 0, y: 0 },
      1,
      falloff(color, strong, hold),
    );
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
  },
});
/** The piece a page needs for it, in the color of its boss's floor. */
export const shadePiece = (color: string) =>
  softOval(PIECE, color, W, H, 0.5, 1, HOLD);

/** What every rig's placement says; a rig may sort by `z`. */
interface Laid {
  key: string;
  piece: string;
  x: number;
  y: number;
  z?: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
}
/** A rig's placements with its shade under them; `unit` is a rig pixel's size. */
export function overShade<P extends Laid>(
  placements: P[],
  { y, w, h, alpha }: FloorShade,
  unit = 1,
): P[] {
  const shade: Laid = {
    key: PIECE,
    piece: PIECE,
    x: 0,
    y: (y + NEARER) / unit,
    z: LOWEST,
    rot: 0,
    sx: (w * WIDER) / W / unit,
    sy: (h * DEEPER) / H / unit,
    alpha: alpha * DARKER,
  };
  return [shade as P, ...placements];
}
