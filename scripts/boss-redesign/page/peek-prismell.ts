// Prismell at a raid's end: half back in its shell, looking out with heavy
// lids, the shell's colors only just coming back.
import {
  layer,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import { openEye } from "../../../apps/client/src/boss-redesign/kit/eye";
import type { Pt } from "../../../apps/client/src/boss-redesign/kit/view";
import { BUILD } from "../../../apps/client/src/boss-redesign/prismell/build";
import { eyesAt } from "../../../apps/client/src/boss-redesign/prismell/eyes";
import { OPAL } from "../../../apps/client/src/boss-redesign/prismell/palette";
import { ROUND } from "../../../apps/client/src/boss-redesign/prismell/shape";

/** The view it rests in: three-quarter. */
export const VIEW = 1;
/** How low it sits, and where its head has gone from its place. */
export const SUNK = { sy: 0.88, sx: 1.04, hx: -16, hy: 12, hrot: 0 };

type Paint = (ctx: Ctx) => void;
const { head: HEAD, shell: SHELL } = BUILD.at[VIEW];
const { sx, sy, hx, hy } = SUNK;
/** Leave out what lies inside the shell, wherever that is on the piece. */
const outside = (paint: Paint, at: Pt, rx: number, ry: number) => (ctx: Ctx) =>
  layer(ctx, 1, (own) => {
    paint(own);
    own.globalCompositeOperation = "destination-out";
    own.beginPath();
    own.ellipse(at.x, at.y, rx, ry, 0, 0, Math.PI * 2);
    own.fill();
  });
/** A piece of its head, drawn about the head's middle, which never squashes. */
export const headOut = (paint: Paint) =>
  outside(
    paint,
    {
      x: SHELL.x * sx - (HEAD.x * sx + hx),
      y: SHELL.y * sy - (HEAD.y * sy + hy),
    },
    ROUND.z,
    ROUND.y,
  );
/** A piece of its body, squashed with it. */
export const bodyOut = (paint: Paint) =>
  outside(paint, SHELL, ROUND.z / sx, ROUND.y / sy);
/** The feeler on the shell's side is inside with that half of its head. */
export const feelerIn = (build: typeof BUILD) => ({
  ...build,
  at: build.at.map((a) => {
    const hidden = Math.min(...a.ants.map((ant) => ant.x));
    return {
      ...a,
      ants: a.ants.map((ant) => (ant.x === hidden ? { ...ant, len: 0 } : ant)),
    };
  }),
});
/** Its colors half gone. */
export const faded = (paint: Paint) => (ctx: Ctx) => {
  ctx.save();
  ctx.filter = "saturate(0.5) brightness(0.93)";
  layer(ctx, 1, paint);
  ctx.restore();
};
export function paintSleepyEyes(ctx: Ctx) {
  for (const [i, at] of eyesAt(VIEW).entries())
    openEye(
      ctx,
      { at, w: 9, h: 10.8, out: i ? -1 : 1, fine: 0.6, bare: true },
      { lid: 0.5, tilt: -0.2 },
      OPAL,
    );
}
