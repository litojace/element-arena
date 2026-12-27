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
/** How a boss's shade differs from today's flat oval, so it shows round it. */
interface Cast {
  /** Soft, it needs a darker middle to weigh what the flat oval does. */
  darker: number;
  wider: number;
  deeper: number;
  /** How much nearer to us it lies. */
  nearer: number;
}
/** Under feet stouter than today's. */
const STANDING: Cast = { darker: 1.4, wider: 1.1, deeper: 1.25, nearer: 5 };
/** Under a boss in the air: darker and clear below it, so its height reads. */
export const FLOATING: Cast = {
  darker: 1.9,
  wider: 1.1,
  deeper: 1.25,
  nearer: 10,
};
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
  cast = STANDING,
): P[] {
  const shade: Laid = {
    key: PIECE,
    piece: PIECE,
    x: 0,
    y: (y + cast.nearer) / unit,
    z: LOWEST,
    rot: 0,
    sx: (w * cast.wider) / W / unit,
    sy: (h * cast.deeper) / H / unit,
    alpha: alpha * cast.darker,
  };
  return [shade as P, ...placements];
}
