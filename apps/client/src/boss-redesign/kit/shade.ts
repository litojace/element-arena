// The soft shade on the floor under a boss that stands or floats over it:
// darkest in its middle, thinning out to nothing. It is one small picture,
// laid at the size today's flat oval has.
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
/** Soft, it needs a darker middle to weigh what the flat oval does. */
const DARKER = 1.6;
/** Below everything else in a rig that sorts its images. */
const LOWEST = -1000;

const falloff = (color: string, strong: number): Stops =>
  Array.from({ length: 13 }, (_, i) => [
    i / 12,
    alpha(color, strong * (1 - smooth(0.1, 1, i / 12))),
  ]);

/** An oval, `w` by `h`, darkest in its middle and nothing at its rim. */
export const softOval = (
  name: string,
  color: string,
  w: number,
  h: number,
  q: number,
  strong = 1,
): PieceSpec => ({
  name,
  box: [-w / 2 - 4, -h / 2 - 4, w / 2 + 4, h / 2 + 4],
  q,
  paint(ctx) {
    ctx.scale(w / 2, h / 2);
    ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 1, falloff(color, strong));
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
  },
});
/** The piece a page needs for it, in the color of its boss's floor. */
export const shadePiece = (color: string) => softOval(PIECE, color, W, H, 0.5);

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
    y: y / unit,
    z: LOWEST,
    rot: 0,
    sx: w / W / unit,
    sy: h / H / unit,
    alpha: alpha * DARKER,
  };
  return [shade as P, ...placements];
}
