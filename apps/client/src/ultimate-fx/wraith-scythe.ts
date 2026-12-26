import { smoothstep } from "../animation/fade-curves";
import { TAU } from "../fx-kits";
import { clamp01 } from "../skins/fx-timing";
import type { Pen } from "./cut-at-floor";
import { SQ, type Pt } from "./solids";
import { WRAITH, line, type WraithPose } from "./wraith-figure";

/**
 * The scythe of Duskveil's wraith, and how it is held at every moment: one
 * pole with both hands on it, upright beside the hood at rest. For a blow it
 * swings down past one shoulder, right round whoever is in the circle, and
 * back up past the other. Tools only.
 */

/** Seconds from the start of a blow: the sweep is over, it is back at rest. */
export const SWEEP = 0.28;
const RESTED = 0.47;
/** Seconds to come down off its shoulder. */
const LOWERS = 0.07;

/** The way it is held. */
interface Stance {
  /** Between its two hands. */
  mid: Pt;
  /** Which way its head is from there (radians), how far, and its foot. */
  way: number;
  up: number;
  foot: number;
  /** Its blade: on along the pole, and across it. */
  blade: Pt;
  /** Where its right hand is along the pole; its left is as far below. */
  hand: number;
}
export interface Hold {
  foot: Pt;
  head: Pt;
  hook: Pt;
  /** Its left and its right hand. */
  grips: [Pt, Pt];
}
/** A blow under way. */
export interface Blow {
  /** Seconds since it began. */
  t: number;
  /** 1 goes round from its left, -1 from its right. */
  side: number;
  /** 1; less when it breaks off. */
  force: number;
}

/** Upright beside its hood; `turn` -1 to 1 is the way it looks. */
const atRest = (turn: number): Stance => ({
  mid: { x: -17 * turn, y: 44 },
  way: -Math.PI / 2 - 0.255 * turn,
  up: 99,
  foot: 41,
  // Edge on as it turns round.
  blade: { x: -20, y: 48 * turn },
  hand: 14 * turn,
});

/** Where on its circle the blade is, `go` 0 to 1 through the sweep. */
export const sweepAngle = (side: number, go: number) => {
  const a = Math.PI * (1.3 - 1.65 * go);
  return side > 0 ? a : Math.PI - a;
};
export const sweepGone = (t: number) => {
  const s = clamp01(t / SWEEP);
  return s * s * (3 - 2 * s);
};

/** Round the circle `r` wide about `ring`, seen from the wraith's hood. */
function inSweep(ring: Pt, r: number, side: number, go: number): Stance {
  const now = sweepAngle(side, go),
    c = Math.cos(now),
    s = Math.sin(now),
    mid = { x: c * 15, y: 62 },
    to = {
      x: ring.x + c * r * 0.86 - mid.x,
      y: ring.y + s * r * 0.86 * SQ - 18 - mid.y,
    },
    up = Math.hypot(to.x, to.y) || 1,
    // Along the circle, back from where it goes.
    hook = { x: s * side * 46, y: -c * side * SQ * 46 };
  return {
    mid,
    way: Math.atan2(to.y, to.x),
    up,
    foot: up * 0.25 + 6,
    blade: {
      x: (hook.x * to.x + hook.y * to.y) / up,
      y: (hook.y * to.x - hook.x * to.y) / up,
    },
    hand: 12 * side,
  };
}

/** How the wraith at `p` holds it, over the circle `r` wide at `ring`. */
export function scytheHeld(
  p: WraithPose,
  turn: number,
  ring: Pt,
  r: number,
  blow?: Blow,
): Hold {
  const rest = atRest(turn),
    // It grows with the cloak.
    ready = clamp01((p.long / 90 - 0.29) / 0.6),
    mix = (a: number, b: number, k: number) => a + (b - a) * k;
  let at = rest;

  if (blow && blow.t < RESTED) {
    const { t, side } = blow,
      // It never reaches less far down than from a hood that has climbed.
      far = { x: ring.x - p.x, y: Math.max(105, ring.y - p.y) },
      swung = inSweep(far, r, side, sweepGone(t)),
      k =
        smoothstep(0, LOWERS, t) *
        (1 - smoothstep(SWEEP * 0.85, RESTED, t)) *
        blow.force,
      // Down past the shoulder it rests on, up past the other.
      round = t < SWEEP / 2 === side > 0 ? TAU : 0;
    at = {
      mid: {
        x: mix(rest.mid.x, swung.mid.x, k),
        y: mix(rest.mid.y, swung.mid.y, k),
      },
      way: mix(rest.way + round, swung.way, k),
      up: mix(rest.up, swung.up, k),
      foot: mix(rest.foot, swung.foot, k),
      blade: {
        x: mix(rest.blade.x, swung.blade.x, k),
        // Back on its shoulder it turns over quickly: edge on, it would be
        // a splinter lying on the cloak.
        y: mix(
          rest.blade.y,
          swung.blade.y,
          t < SWEEP / 2 ? k : smoothstep(0.55, 0.98, k),
        ),
      },
      hand: mix(rest.hand, swung.hand, k),
    };
  }
  const c = Math.cos(at.way),
    s = Math.sin(at.way),
    on = (d: number): Pt => ({
      x: p.x + at.mid.x + c * d,
      y: p.y + at.mid.y * (0.4 + 0.6 * ready) + s * d,
    });
  return {
    foot: on(-at.foot * ready),
    head: on(at.up * ready),
    hook: {
      x: (c * at.blade.x - s * at.blade.y) * ready,
      y: (s * at.blade.x + c * at.blade.y) * ready,
    },
    grips: [on(-at.hand), on(at.hand)],
  };
}

/** The scythe itself; `hook` is the way its blade points. */
export function scythe(g: Pen, hold: Hold, alpha: number) {
  const { foot, head, hook } = hold,
    d = Math.hypot(head.x - foot.x, head.y - foot.y);
  if (d < 2 || alpha <= 0) return;
  const up = { x: (head.x - foot.x) / d, y: (head.y - foot.y) / d },
    at = (u: number, v: number): Pt => ({
      x: head.x + hook.x * u + up.x * v,
      y: head.y + hook.y * u + up.y * v,
    }),
    back = [at(-0.12, 5), at(0.3, 11), at(0.66, 6), at(1, -9)],
    edge = [at(0.62, -3), at(0.3, 0), at(-0.08, -5)];
  // Its ink goes round the foot of the pole as well.
  g.lineStyle(6.6, WRAITH.ink, alpha);
  line(g, { x: foot.x - up.x * 1.7, y: foot.y - up.y * 1.7 }, head);
  g.lineStyle(3.2, 0x8a6f9e, alpha);
  line(g, foot, head);
  g.lineStyle(3.8, WRAITH.ink, alpha).strokePoints(
    [...back, ...edge],
    true,
    true,
  );
  g.fillStyle(WRAITH.steelDark, alpha).fillPoints([...back, ...edge], true);
  // Seen edge on it has no width to fill: a bar of steel, not only its ink.
  g.lineStyle(1.8, WRAITH.steel, alpha).strokePoints(
    [at(-0.02, 1), at(0.31, 4), at(0.64, 1), at(0.97, -8.4)],
    false,
  );
  g.fillStyle(WRAITH.steel, alpha).fillPoints(
    [at(0, 1), at(0.32, 5), at(0.66, 1), at(1, -9), ...edge],
    true,
  );
}
