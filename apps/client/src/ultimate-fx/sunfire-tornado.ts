import type Phaser from "phaser";
import { smoothstep } from "../animation/fade-curves";
import { FIRE } from "../fire/tones";
import { STAND_STEP, UNDER_STAND, type Fx } from "../fx-engine";
import { TAU, ease } from "../fx-kits";
import { standHidingNoOne } from "./fighter-spots";
import { fireDrake, type DrakePath } from "./fire-drake";
import {
  HEAVY,
  fireTornado,
  type Funnel,
  type Tornado,
  type Wake,
} from "./fire-tornado";
import { viewTop } from "./view-top";

/**
 * Sunfire Pillar's tornado from its first turn high up to its last: it gathers
 * over the aim, drills down, stands with a drake of fire winding up round it,
 * and lets go of the floor. How it looks is `fire-tornado.ts`'s; this says
 * when.
 */
/** How it is at one moment: its end so high (px), or `risen`, that share of
 * the way to the top of the picture. */
interface Stage extends Pick<Tornado, "pointed" | "wide" | "alpha"> {
  tip?: number;
  risen?: number;
  drake?: Drake;
}
interface Drake {
  /** How far its head has climbed (shares of what is seen of the tornado). */
  climbed: number;
  /** How much of it is seen, 0 to 1. */
  seen: number;
}
interface Spot {
  x: number;
  y: number;
  radius: number;
  id: number;
}

/** Its foot is this far in front of the middle (a share of the radius): it is
 * round, so the lava shows all about it. */
const FOOT = 0.1;
export const footOf = (z: { y: number; radius: number }) =>
  z.y + z.radius * FOOT;

/** Its end hangs this high as the cast begins, and as it lets go (px). */
const HANGS = { from: 330, to: 235 };
/** It drills down in the last of its warning (seconds). */
const DRILLS = 0.2;
/** How long before its zone ends it lets go (s), how far it has risen by then,
 * and how long it takes for the rest (s). */
const LETS_GO = { before: 0.26, risen: 0.4, rest: 0.34 };

/** Called, `k` of the cast: high up the fire gathers and begins to turn. */
export const gathering = (k: number, reduced: boolean): Stage => ({
  tip: HANGS.from + (HANGS.to - HANGS.from) * k,
  ...{ pointed: 1, wide: 0.5 + 0.35 * k },
  alpha: smoothstep(0, 0.45, k) * (reduced ? 0.5 : 1),
});
/** `left` seconds of its warning, `k` of it over: its end drills down. */
export function drilling(left: number, k: number, reduced: boolean): Stage {
  const d = reduced ? 1 : Math.max(0, 1 - left / DRILLS);
  return {
    ...{ tip: HANGS.to * (1 - d * d), pointed: 1, wide: 0.85 + 0.15 * d },
    alpha: reduced ? 0.5 + 0.5 * k : 1,
  };
}

/** The drake's climb: out of the lava at once this far, then on and on for as
 * long as it burns, and away into the sky (shares of what is seen). */
const CLIMBS = { first: 0.45, for: 0.55, whole: 0.96, away: 1.7 };
/** Held still, it is there from the first, half way up. */
const STILL = 0.74;

/** How far it is on its way up, as its zone's last moments go by: 0 to 1. */
export const lettingGo = (left: number) =>
  smoothstep(0, 1, 1 - left / LETS_GO.before);
/** It burns, for `t` seconds now and `left` more. */
export function standing(t: number, left: number, reduced: boolean): Stage {
  if (reduced)
    return {
      ...{ tip: 0, pointed: 0 },
      drake: { climbed: STILL, seen: smoothstep(0, 0.3, t) },
    };
  const { first, whole } = CLIMBS,
    climbed =
      first * ease(Math.min(1, t / CLIMBS.for)) +
      ((whole - first) * t) / (t + left);
  return {
    ...unwinding(lettingGo(left) * LETS_GO.risen),
    // It has just come down: its end spreads on the floor.
    ...(t < 0.09 ? { pointed: 1 - smoothstep(0, 0.09, t) } : {}),
    drake: { climbed, seen: smoothstep(0.05, 0.17, t) },
  };
}
/** Its zone is over, for `t` seconds now; nothing once it is gone. */
export function leaving(t: number, reduced: boolean): Stage | undefined {
  const k = t / (reduced ? 0.25 : LETS_GO.rest);
  if (k >= 1) return;
  if (reduced)
    return {
      ...{ tip: 0, pointed: 0, alpha: 1 - k },
      drake: { climbed: STILL, seen: 1 - k },
    };
  return {
    ...unwinding(LETS_GO.risen + (1 - LETS_GO.risen) * k),
    drake: {
      climbed: CLIMBS.whole + (CLIMBS.away - CLIMBS.whole) * k ** 1.3,
      seen: 1 - smoothstep(0.45, 1, k),
    },
  };
}
/** It lets go of the floor and unwinds upward: `k` of the way. */
const unwinding = (k: number): Stage => ({
  risen: k ** 1.5,
  pointed: smoothstep(0, 0.35, k),
  wide: 1 + 0.2 * k,
  alpha: 1 - smoothstep(0.5, 1, k),
});

/** The drake's coils: how far one is over the last (px), how far off the
 * funnel's side (shares of its size), at least how wide (of the radius), how
 * flat they look, how high the first begins (px: the funnel's foot is seen
 * under it), and how steeply each goes down behind the fire where it turns away
 * on the right, so it is seen to go on (px, of its size). */
const COILS = {
  ...{ apart: 172, off: 12, least: 0.58, tilt: 0.17 },
  ...{ from: 36, dives: 26 },
};
/** Below this (px) no coil dives, and the body is lifted so much, of its size,
 * into the fire's foot it comes out of: it never lies on the lava before it. */
const ROOT = { under: 80, lift: 20 };
/** Which way round it is at height h (radians; 0 the right, a quarter the
 * front). */
const roundAt = (h: number) => ((h - COILS.from) / COILS.apart) * TAU;
/** A whole climb (px), which its length is a share of. */
const CLIMB = 440;
/** Its size where the radius is 90. */
const DRAKE = 1.32;
/** Behind its head its neck swings this much further out than the coils (a
 * share of its size) where it comes round from the back, so it is seen to: most
 * so far behind the head, less at it, and no more so far down (shares of the
 * climb). */
const NECK = { out: 40, atHead: 0.75, most: 0.06, over: 0.17 };
/** Its head is away behind the funnel, whole again as it comes round: from and
 * to so far in front (-1 the back, 0 its sides), as it goes and as it comes. */
const AWAY = { goes: [-0.6, -0.25], comes: [-0.97, -0.55] } as const;
/** How much faster its head goes behind the funnel than before it, where it
 * takes its time (below 1, or it would turn back). */
const HURRIES = 0.72;
/** How far up its head is when it has climbed `h` px at an even pace. */
const hurried = (h: number) =>
  h +
  ((HURRIES * COILS.apart) / TAU) *
    (Math.cos(roundAt(h)) - Math.cos(roundAt(0)));
/** What is seen of the tornado, for the drake to climb: from, to (px). */
const SEEN = { least: 210, most: 400, under: 70, still: 270 };

/** As much of the funnel's half as is solid whatever its ragged edge does, and
 * how much higher than its place the far side of a coil is seen (px). */
const COVERS = { solid: 0.8, up: 30 };
/** Up round `f`, as wide as it is there: it leans and lags with it. `head` is
 * how far up its head is (a share of the climb). */
const roundFunnel =
  (f: Funnel, r: number, size: number, head: number): DrakePath =>
  (k) => {
    const h = k * CLIMB,
      a = roundAt(h),
      { x, y } = f.middle(Math.max(0, h)),
      front = Math.sin(a),
      comes = smoothstep(-0.4, 0.4, Math.cos(a)),
      rooted = 1 - smoothstep(0, ROOT.under, h),
      neck =
        smoothstep(head - NECK.over, head - NECK.most, k) *
        (1 - (1 - NECK.atHead) * smoothstep(head - NECK.most, head, k)),
      round =
        Math.max(f.half(h) * 1.08 + COILS.off * size, r * COILS.least) +
        // Widest on its far side: it must not turn in front of the fire.
        neck * comes * (1 - smoothstep(-0.3, 0.5, front)) * NECK.out * size,
      // Its neck goes on down behind the fire as steeply as the coil that comes
      // out on the other side: no arch over the back.
      tilt = COILS.tilt * (front < 0 ? 1 - neck : 1),
      dives =
        (comes * smoothstep(0, 0.6, -front) * COILS.dives * (1 - rooted) -
          ROOT.lift * rooted) *
        size,
      [gone, whole] = Math.cos(a) > 0 ? AWAY.comes : AWAY.goes;
    return {
      x: x + Math.cos(a) * round,
      y: y - Math.min(0, h) + front * round * tilt + dives,
      front,
      headed: smoothstep(gone, whole, front),
      covered:
        front < 0 &&
        (f.t.alpha ?? 1) >= 1 &&
        Math.abs(Math.cos(a)) * round <
          COVERS.solid * Math.min(f.half(h), f.half(h + COVERS.up)),
    };
  };

/** Draws it over (x, y) as `stage` says, whoever is behind it seen in front of
 * it. `wake` is the way its foot came. */
export function sunfireTornado(
  fx: Fx,
  scene: Phaser.Scene,
  { x, y, radius: r, id }: Spot,
  { drake, tip = 0, risen = 0, ...how }: Stage,
  wake?: Wake,
) {
  const top = viewTop(scene, y),
    foot = footOf({ y, radius: r }),
    end = tip + risen * (foot - top),
    half = r * HEAVY.crown * 0.8,
    // Gone up, the drake's tail still hangs under the funnel's end.
    bottom = drake ? foot : foot - end,
    stands = standHidingNoOne(fx.fighters(), foot, {
      ...{ left: x - half, right: x + half, top, bottom },
    }),
    before = fx.stand(stands),
    behind = fx.stand(stands - STAND_STEP),
    size = (DRAKE * r) / 90,
    // Held still, it must not turn as the view moves.
    seen = fx.reduced
      ? SEEN.still
      : Math.min(SEEN.most, Math.max(SEEN.least, foot - top - SEEN.under));
  fireTornado(fx, behind, before, {
    ...{ shape: HEAVY, x, foot, r, top, seed: id, tones: FIRE, ...how },
    tip: end,
    before: (seconds) =>
      wake && !fx.reduced ? wake.before(seconds) : { x, y },
    time: fx.reduced ? 0 : fx.time,
    depth: fx.standDepth(stands) - UNDER_STAND,
    winds: drake && {
      there: drake.seen,
      draw: (f, side) => {
        const head = hurried(drake.climbed * seen) / CLIMB;
        fireDrake(
          side === "before" ? before : behind,
          roundFunnel(f, r, size, head),
          ...([head, side, size, drake.seen, !fx.lavish] as const),
        );
      },
    },
  });
}
