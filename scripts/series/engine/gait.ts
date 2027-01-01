/**
 * Walking and running that belong to the ground (HANDOVER.md, "Steps"): a way
 * is a row of footprints, and all a body does on it comes from how far along
 * it is, never from the clock. A foot stays on its print while the body goes
 * over it, then swings on to its next one. check-steps.mts holds them to it.
 */
import type { Point } from "./arms";
import { ANKLE_FLAT, HIPS, type LegPose } from "./legs";
import { clamp, ease, mix } from "./time";

interface Print {
  /** How far along the way, in the place's units. */
  at: number;
  /** Whose: the far leg's, as the viewer sees it, or the near one's. */
  far: boolean;
  /** Down from so far before its body, and to so far behind it, if not as
   *  its way says: a quick step of a turn. In the place's units. */
  before?: number;
  after?: number;
}
export interface Way {
  prints: readonly Print[];
  /** Along the picture's x to the right, or to the left. */
  goes: 1 | -1;
  /** A foot is down from so far before its body to so far behind it. */
  reach: number;
  /** How high the body goes between two steps, in rig units. */
  rises: number;
  /** How high a foot comes on its way forward, in rig units. */
  lifts: number;
  /** How high in the picture the ground is there; level if left out. */
  ground?: (x: number) => number;
}
/** How far apart the feet of one who stands are, in rig units. */
export const STANDING = HIPS.side * 2;

interface Asked {
  from: number;
  to: number;
  /** The place's units a rig unit. */
  size: number;
  /** From one print to the next, and how far a foot is down either way of its
   *  body, in rig units. */
  step?: number;
  reach?: number;
  /** It runs backwards. */
  backwards?: boolean;
  rises?: number;
  lifts?: number;
  ground?: Way["ground"];
}
const HARDLY = 1.08;
/** So many steps, from standing to standing. */
export function stepsOver(asked: Asked): Way {
  const { from, to, size } = asked,
    goes = to > from ? 1 : -1,
    long = Math.abs(to - from),
    half = (STANDING / 2) * size,
    count = Math.max(1, Math.round(long / (2 * half)));
  const start = goes * from + half;
  return {
    ...{ goes, ground: asked.ground },
    ...{ rises: asked.rises ?? 0.7, lifts: asked.lifts ?? 2.4 },
    reach: Math.max(half, long / count / 2) * HARDLY,
    prints: [
      { at: goes * from - half, far: false },
      ...Array.from({ length: count + 1 }, (_, i) => ({
        at: start + (long / count) * i,
        far: i % 2 === 0,
      })),
    ],
  };
}
/** On its way already; with `stops`, shorter and shorter steps until it stands
 *  at `to`. */
export function runOver({ stops, ...asked }: Asked & { stops?: boolean }): Way {
  const { from, to, size, step = 18, reach = 6.5, backwards = false } = asked,
    goes = to > from ? 1 : -1,
    half = (STANDING / 2) * size;
  const prints: Print[] = [];
  let at = goes * to + (stops ? half : (step + reach) * size),
    gap = stops ? STANDING : step,
    far = !backwards;
  while (at > goes * from - 2 * step * size) {
    prints.unshift({ at, far });
    at -= gap * size;
    if (prints.length > 1) gap = Math.min(step, gap * 1.3);
    far = !far;
  }
  return {
    ...{ goes, prints, ground: asked.ground, reach: reach * size },
    ...{ rises: asked.rises ?? 2.2, lifts: asked.lifts ?? 2.6 },
  };
}

/** Where a foot is just now: on a print, or `k` of the way to the next. */
interface Foot {
  at: number;
  down: boolean;
  k: number;
  left: number;
  lands: number;
}
function footAt({ prints, reach }: Way, far: boolean, body: number): Foot {
  const own = prints.filter((it) => it.far === far);
  if (!own.length) throw new Error("A way without a print of both feet");
  const landsOn = ({ at, before = reach }: Print) => at - before;
  const next = own.findIndex((it) => body < landsOn(it)),
    last = next < 0 ? own.length - 1 : Math.max(0, next - 1),
    { at: from, after = reach } = own[last],
    goesTo = next < 0 ? own[last] : (own[Math.max(next, 1)] ?? own[last]),
    to = goesTo.at;
  const leaves = Math.min(from + after, (from + to) / 2);
  if (to === from || body <= leaves)
    return { at: from, down: true, k: 0, left: leaves, lands: leaves };
  const lands = landsOn(goesTo),
    k = clamp((body - leaves) / (lands - leaves || 1));
  return {
    ...{ at: mix(from, to, ease(k, 0, 1)), down: false, k },
    ...{ left: leaves, lands },
  };
}

/** How a sole tips: on its toes well behind the body, on its heel well ahead;
 *  flat on the ground between. `out` is its place, 1 a whole reach ahead. */
const TOES = { from: 0.35, turn: 0.55, up: 1.6 } as const,
  HEEL = { from: 0.7, turn: 0.32 } as const;
const onToes = (out: number) => clamp((-out - TOES.from) / (1 - TOES.from));
const onHeel = (out: number) => clamp((out - HEEL.from) / (1 - HEEL.from));
/** How much of a foot's way its hip goes along with it. */
const HIPS_GO = 0.45;
/** And so far at most, in rig units: a longer stride would have the top of its
 *  thigh out from under the belly (check-cut-ends.mts). */
const HIPS_MOST = 5.6;

/** A hip goes over its foot, where the way starts or ends, from so many reaches
 *  away on: at once as it lands, or for a soft leg little by little. */
const OVER_FOOT = { all: 1, none: 1.16 } as const;
const isOver = (off: number) => (Math.abs(off) <= OVER_FOOT.all ? 1 : 0);
const comesOver = (off: number) =>
  1 - ease(Math.abs(off), OVER_FOOT.all, OVER_FOOT.none);

export interface Gait {
  legs: LegPose[];
  /** How far the body is over where it stands, in rig units: more than 0 in
   *  the air, less when a leg gives under it. */
  rise: number;
  /** Both feet are off the ground. */
  flies: boolean;
  /** How far the far leg is ahead of the near one, -1 to 1: for the arms. */
  swing: number;
  /** The print it pushed off from last, in the place. */
  behind: Point;
}
/** Those legs as it stops, `k` of the way to standing: from the side the game
 *  draws both under the body, so the near one's thigh goes in under it. */
export const comesToStand = (legs: readonly LegPose[], k: number): LegPose[] =>
  legs.map((leg) => (leg.near ? { ...leg, sinks: k } : leg));
/** One at `x`, its foot's line at `y`, on its way: seen from the side. */
export const gaitAt = (
  way: Way,
  at: { x: number; y: number; size: number },
  facing: "left" | "right",
): Gait => gaitRound(way, at, facing === "right" ? 1 : -1);
/** From the front each hip is so far out, in rig units. */
const HIPS_OUT = 5.9;
/** A leg comes out over its body between these two shares of a turn. */
const COMES_NEAR = { from: 0, to: 0.95 } as const;
/** So much deeper it goes into its knees as it is toward us, in rig units. */
const DIPS = 1;
/** The same of a body that turns round on its way (engine/turn-round.ts): its
 *  hips look to the left at -1, at us at 0, to the right at 1. Its feet stay
 *  whose they are: the way's far one is so for whoever looks to `told`'s side,
 *  and the near one as it looks to the other. */
export function gaitRound(
  way: Way,
  { x, y, size }: { x: number; y: number; size: number },
  hips: number,
  told: -1 | 1 = hips > 0 ? 1 : -1,
): Gait {
  const { goes, reach, prints } = way,
    ahead = hips > 0 ? 1 : -1,
    aside = Math.abs(hips),
    body = goes * x,
    ground = way.ground ?? (() => y);
  const feet = {
    far: footAt(way, told === ahead, body),
    near: footAt(way, told !== ahead, body),
  };
  const flies = !feet.far.down && !feet.near.down;
  const rise = riseOf(way, body, feet, flies) - DIPS * (1 - aside ** 2);
  const first = prints[0].at,
    last = prints.at(-1)!.at;
  /** 1 where the way starts or ends: there it stands as the rig does. */
  const still = clamp(
    1 - Math.min(Math.abs(body - first), Math.abs(last - body)) / reach + 1,
  );
  const out = (foot: Foot) => ((foot.at - body) * goes * ahead) / reach;
  const legs = (["far", "near"] as const).map((which): LegPose => {
    const foot = feet[which],
      at = goes * foot.at,
      slopes = (ground(at) - y) / size,
      off = out(foot),
      toes = onToes(off) * aside,
      long = (at - x) / size,
      // (From the front the one that will be far is on the side it turns to.)
      hipsOut = (which === "far" ? 1 : -1) * ahead * HIPS_OUT,
      hipAt = (over: number) =>
        mix(
          hipsOut,
          clamp(long * mix(HIPS_GO, 1, still * over), -HIPS_MOST, HIPS_MOST),
          aside,
        ),
      hip = hipAt(isOver(off));
    return {
      leg: (which === "near") === ahead > 0 ? "legR" : "legL",
      hip: { x: hip, y: HIPS.up - rise },
      hipEases: hipAt(comesOver(off)) - hip,
      foot: {
        x: long,
        y:
          slopes +
          ANKLE_FLAT -
          TOES.up * toes -
          (foot.down
            ? 0
            : way.lifts * Math.sin(Math.PI * foot.k) + Math.max(0, rise)),
      },
      knee: ahead > 0 ? -1 : 1,
      toes: hips,
      sole: ahead * (TOES.turn * toes - HEEL.turn * onHeel(off) * aside),
      near: which === "near",
      ...(aside < 1 && {
        sinks: 1 - ease(aside, COMES_NEAR.from, COMES_NEAR.to),
      }),
      down: foot.down,
      slopes,
    };
  });
  const passed =
    prints.filter((it) => it.at + reach <= body).at(-1) ?? prints[0];
  return {
    ...{ legs, rise, flies },
    swing: clamp((out(feet.far) - out(feet.near)) / 2, -1, 1),
    behind: { x: goes * passed.at, y: ground(goes * passed.at) },
  };
}
/** Up between two steps, and down a little on the leg that takes it. */
const GIVES = 0.55;
function riseOf(
  { rises, reach }: Way,
  body: number,
  { far, near }: { far: Foot; near: Foot },
  flies: boolean,
) {
  if (flies) {
    const left = Math.max(far.left, near.left),
      lands = Math.min(far.lands, near.lands),
      k = clamp((body - left) / (lands - left || 1)),
      // (What falls is as high as its time in the air squared: in a hop of two
      // frames a body that went all the way up would shake.)
      high = Math.min(1, (lands - left) / reach) ** 2;
    return rises * high * 4 * k * (1 - k);
  }
  // (On both, it is on the one it is nearest to.)
  const off = Math.min(
    ...[far, near]
      .filter((it) => it.down)
      .map((it) => Math.abs(body - it.at) / reach),
  );
  return -GIVES * rises * (1 - Math.min(1, off) ** 2);
}

/** Sliding to a stop: heels down ahead of it. */
export function skiddingLegs(facing: "left" | "right"): LegPose[] {
  const ahead = facing === "right" ? 1 : -1;
  return (["far", "near"] as const).map((which) => ({
    leg: (which === "near") === ahead > 0 ? "legR" : "legL",
    hip: { x: ahead * (which === "far" ? 5 : 0.6), y: HIPS.up + 0.8 },
    foot: { x: ahead * (which === "far" ? 9.4 : 5), y: ANKLE_FLAT - 0.4 },
    knee: ahead > 0 ? -1 : 1,
    toes: ahead,
    sole: -ahead * 0.3,
    near: which === "near",
  }));
}

/** When, of the last `lasts` seconds, a foot pushed off, and from where. */
export function pushesOf(
  way: Way,
  t: number,
  lasts: number,
  xAt: (t: number) => number | undefined,
) {
  const pushes: (Point & { age: number })[] = [],
    EVERY = 1 / 60;
  // (On the film's own grid, so a puff does not jitter from frame to frame.)
  for (let i = Math.floor(t / EVERY); i > (t - lasts) / EVERY; i--) {
    const now = xAt(i * EVERY),
      then = xAt((i - 1) * EVERY);
    if (now === undefined || then === undefined) continue;
    for (const { at } of way.prints) {
      const gone = at + way.reach,
        x = way.goes * at;
      if (way.goes * then < gone && way.goes * now >= gone)
        pushes.push({ x, y: way.ground?.(x) ?? NaN, age: t - i * EVERY });
    }
  }
  return pushes;
}
