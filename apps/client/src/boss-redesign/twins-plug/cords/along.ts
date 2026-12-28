// Painting something long along a run, in what it is made of (a CordLook).
import type { Ctx } from "../../kit/brush";
import type { Rgb } from "../../kit/color";
import type { Ball } from "../../kit/tube";
import { viewAt } from "../../kit/view";
import type { Pre } from "../../twins/shape";
import type { Field } from "../field";
import { lightIn, type Lit } from "../light";
import { paintField, type Hit } from "../march";
import type { Mood } from "../palette";

/** An arm at each side, and two legs between them. */
export const REACHES = ["arm", "leg"] as const;
export type Reach = (typeof REACHES)[number];
const FLAT = viewAt(0, 0, 0);
/** Its slope is felt over this many units: no facet of the curve shows. */
const FEEL = 1.3;

/** Where a point is by a cord: how far along it, and to which side of its middle. */
export interface Beside {
  /** 0 at its root, 1 at its end. */
  s: number;
  /** Units from its root, along it. */
  run: number;
  /** Units to go to its end. */
  left: number;
  side: number;
  /** Past the end of this half, straight on: 0 beside it. */
  past: number;
}
/** Whose limb it is, and in what temper. */
export interface Whose {
  pre: Pre;
  mood: Mood;
  reach: Reach;
}
/** What a cord is made of: how far a point is from it, and its color there. */
export interface CordLook {
  field(at: Beside, z: number, reach: Reach): number;
  skin(at: Beside, hit: Hit, lit: Lit, as: Whose): Rgb;
  /** How thick it is at its joint. */
  thick: number;
  /** Units each half goes on under the other. */
  laps: number;
}
const lengths = (balls: Ball[]) => {
  let sum = 0;
  return balls.map(({ at }, i) => {
    if (i)
      sum += Math.hypot(at.x - balls[i - 1].at.x, at.y - balls[i - 1].at.y);
    return sum;
  });
};
/** Finds where points are by one half of a cord. */
function besides(all: Ball[], from: number, to: number) {
  const run = lengths(all),
    whole = run[run.length - 1],
    steps = all.length - 1,
    [a, b] = [from, to].map((s) => Math.round(s * steps));
  return (x: number, y: number): Beside => {
    let best = Infinity,
      i = a;
    for (let k = a; k <= b; k++) {
      const { at } = all[k],
        d = (x - at.x) ** 2 + (y - at.y) ** 2;
      if (d < best) [best, i] = [d, k];
    }
    // On the nearer of the two stretches that meet there.
    const on = [i - 1, i]
      .filter((k) => k >= a && k < b)
      .map((k) => {
        const p = all[k].at,
          q = all[k + 1].at,
          [ux, uy] = [q.x - p.x, q.y - p.y],
          long = Math.hypot(ux, uy),
          [dx, dy] = [x - p.x, y - p.y],
          t = (dx * ux + dy * uy) / long,
          at = Math.max(0, Math.min(long, t)),
          off = Math.hypot(dx - (ux / long) * at, dy - (uy / long) * at),
          // Past an end of this half, and how far beside the way it goes on.
          past = (k === a && t < 0) || (k === b - 1 && t > long) ? t - at : 0,
          turn = Math.sign(dy * ux - dx * uy) || 1;
        return {
          run: run[k] + at,
          past,
          off,
          side: turn * (past ? Math.sqrt(off * off - past * past) : off),
        };
      })
      .reduce((m, n) => (n.off < m.off ? n : m));
    return { ...on, s: on.run / whole, left: whole - on.run };
  };
}
/** Paint the stretch of a run between two shares of it. */
export function paintAlong(
  ctx: Ctx,
  look: CordLook,
  run: Ball[],
  whose: Whose,
  from = 0,
  to = 1,
) {
  const beside = besides(run, from, to),
    field: Field = (x, y, z) => look.field(beside(x, y), z, whose.reach),
    lit = lightIn(FLAT, field);
  paintField(
    ctx,
    field,
    FLAT,
    (hit) => look.skin(beside(hit.p.x, hit.p.y), hit, lit(hit), whose),
    { feel: FEEL },
  );
}
