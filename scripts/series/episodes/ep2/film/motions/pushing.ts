/** The two against each other over the box: shots 1, 30, 31 and 33. The box
 *  goes on by one shove at a time, and only while Cindrake's legs push. */
import { both, FRONT, SIDE } from "../../../../engine/arm-poses";
import type { LegPose } from "../../../../engine/legs";
import { tuckedLegs } from "../../../../engine/legs";
import { TAILS } from "../../../../engine/tail-poses";
import { bump, clamp, ease, mix, unsure } from "../../../../engine/time";
import type { Actor } from "../../cast/actors";
import { bows, leansBack } from "../../cast/leaning";
import {
  GLARES,
  heelOf,
  holds,
  holdsAtTheFire,
  noseOf,
  ONE_SHOVE,
  onlyItsArms,
  pushes,
  snortsAt,
  SQUEEZED,
} from "../../cast/push-poses";
import type { Ready } from "../../clips/clip";
import { BENCH, CINDRAKE_DRIFTED, onBench } from "../../kitchen-map";
import { drawEmbers } from "../../kitchen/embers";
import { drawFlourFalling } from "../../kitchen/flour-burst";
import { drawGlideStreak } from "../../kitchen/glide-streak";
import type { Place } from "../../kitchen/lens";
import { drawSnort } from "../../kitchen/snort";
import { theShot } from "../../plan/timed";
import { overFlour } from "../../shots/over-flour";
import { PUSHED } from "../../shots/pushed";
import { linesIn } from "../lines";
import { momentAt, type Moment } from "../moment";
import { nearer, type Change, type Motion } from "../motion";
import { wavers, trucked } from "../moves";

/** Shoves one after the other: from when, one every so many seconds, so many,
 *  and how far each takes the box, 1 if it says nothing. */
interface Shoves {
  from: number;
  every: number;
  count: number;
  far?: number;
}
/** The first part of each is the push; then it takes another hold. */
const PUSHING = 0.55;
/** How many it has made at `t`, and what there is of the next. */
export function shovesAt(t: number, { from, every, count }: Shoves) {
  const own = clamp((t - from) / every, 0, count),
    whole = Math.min(Math.floor(own), count);
  return whole + ease(own - whole, 0, PUSHING);
}
/** How hard it pushes just now, 0 to 1. */
const heaves = (t: number, { from, every, count }: Shoves) => {
  const own = (t - from) / every;
  return own < 0 || own >= count ? 0 : bump(own % 1, 0, PUSHING);
};
/** Somebody's pose without what its body does: the still's own does that. */
const posed = ({ id: _, act: __, ...pose }: Actor): Change => pose;

/** It leans in with every shove. */
const leansIn = (heave: number): Change["act"] =>
  function (s) {
    s.squash(1 + 0.03 * heave, 1 - 0.04 * heave);
  };
/** It gives way with every shove, and won't. */
const givesWay = (t: number, heave: number): Change["act"] =>
  function (s) {
    wavers(s, t, 0.4);
    bows(s, -3 * heave + 1.2 * unsure(t));
    s.squash(1 - 0.02 * heave, 1 + 0.02 * heave);
  };
const tailSways = (t: number): Actor["sways"] => ({
  t,
  by: (then) => 6 * Math.sin(then * 5),
});
/** What its heels leave: the ridge behind them, the tracks before them, and
 *  while they slide the flour that flies. */
const underHeels = (
  ready: Ready,
  box: number,
  t: number,
  { slides, tracks }: { slides: boolean; tracks: number },
) => ({
  things: [
    ready.ridge(heelOf(box)),
    // (Behind Voltkit: it hides no feet.)
    ...(slides
      ? [ready.wake({ ...heelOf(box), y: BENCH.lane - 0.05 }, t, 0.7)]
      : []),
  ],
  covers: overFlour({ tracks: [heelOf(box).x + 0.1, tracks] }).covers(ready),
});

/** Shot 1: shove by shove to the fire. */
const INTO_THE_FIRE: Shoves = { from: -0.12, every: 0.62, count: 4 };
const toTheFire = (t: number) =>
  PUSHED[33] + ONE_SHOVE * (INTO_THE_FIRE.count - shovesAt(t, INTO_THE_FIRE));
const shoots: Motion = {
  nears: 0,
  who({ t }) {
    const box = toTheFire(t),
      heave = heaves(t, INTO_THE_FIRE);
    return {
      cindrake: { ...posed(onlyItsArms(box)), act: leansIn(0) },
      voltkit: {
        ...posed(holdsAtTheFire(box)),
        ...{ sways: tailSways(t), act: givesWay(t, heave) },
        // (The first picture is the cover: it shrieks before we hear it.)
        whenQuiet: t < 0.3 ? "agape" : "eek",
      },
    };
  },
  scene({ t }, still, ready) {
    const box = toTheFire(t);
    return {
      lens: trucked(still.lens, box - PUSHED[33]),
      ...underHeels(ready, box, t, {
        ...{ slides: heaves(t, INTO_THE_FIRE) > 0, tracks: 1 },
      }),
    };
  },
};

const LEAP = { off: 0.04, lands: 0.45 } as const;
/** Shot 30: hardly landed, it pushes, quick and light: nobody holds against it. */
const ALONE: Shoves = { from: 0.55, every: 0.26, count: 4 };
const aloneAt = (t: number) => PUSHED[27] - ONE_SHOVE * shovesAt(t, ALONE);
const LANDS_AT = pushes(PUSHED[27]).at;
/** Out of the drift on the floor up onto the bench, behind the box. */
function leapsAt(t: number): Place {
  const k = clamp((t - LEAP.off) / (LEAP.lands - LEAP.off));
  return {
    x: mix(CINDRAKE_DRIFTED.x, LANDS_AT.x, k),
    y: mix(CINDRAKE_DRIFTED.y, LANDS_AT.y, k),
    up: mix(0, LANDS_AT.up, k) + 0.95 * 4 * k * (1 - k) * (1 - 0.25 * k),
  };
}
/** The flour stays behind in the air: so white it still is, from all over to
 *  no more than the dust that lies on everybody. */
const stillWhite = (t: number) => 1 - ease(t, 0.06, LEAP.lands);
/** Where it comes off, one puff after the other. */
const COMES_OFF = [0.06, 0.15, 0.24, 0.33] as const;
const magmaLeap: Motion = {
  nears: 0,
  who({ t }) {
    if (t < LEAP.lands) {
      const now = leapsAt(t),
        ground = now.y > BENCH.front ? 0 : BENCH.tall,
        dives = ease(t, 0.2, LEAP.lands),
        crouches = 1 - ease(t, 0, LEAP.off + 0.06);
      return {
        cindrake: {
          ...{ anew: true, box: undefined, mouth: "agape", flame: 1.6 },
          ...GLARES,
          ...{ at: { ...now, up: ground }, tail: TAILS.streams },
          ...{ lifted: Math.max(0, now.up - ground), floured: stillWhite(t) },
          legs: t > LEAP.off ? tuckedLegs("left") : undefined,
          arms: both({ upper: 84, fore: 118 }, { upper: 74, fore: 108 }),
          act(s) {
            leansBack(s, mix(10, -16, dives));
            s.squash(0.95 + 0.12 * crouches, 1.08 - 0.2 * crouches);
          },
        },
      };
    }
    const hits = bump(t, LEAP.lands - 0.02, LEAP.lands + 0.14),
      leans = leansIn(heaves(t, ALONE));
    return {
      cindrake: {
        ...posed(pushes(aloneAt(t), shovesAt(t, ALONE))),
        flame: mix(1.5, 1.1, ease(t, LEAP.lands, LEAP.lands + 0.3)),
        act(s) {
          s.squash(1 + 0.1 * hits, 1 - 0.13 * hits);
          leans?.(s);
        },
      },
    };
  },
  scene: ({ t }, still, { box }) => ({
    // (All of Cindrake is there from the first picture on.)
    lens: trucked(
      still.lens,
      0.8 * (aloneAt(t) - PUSHED[27]) + 0.42 * (1 - ease(t, 0, 0.55)),
    ),
    things: t < LEAP.lands ? [box(9, onBench(PUSHED[27]))] : [],
  }),
  over(c, t, { poof }, { lens }) {
    drawEmbers(c, lens, t, {
      at: leapsAt,
      ...{ from: LEAP.off, until: LEAP.lands },
    });
    for (const at of COMES_OFF) {
      const was = leapsAt(at);
      poof(c, lens, { ...was, up: was.up + 0.4 }, t - at, {
        ...{ wide: 0.42, lasts: 0.5 },
      });
    }
    drawFlourFalling(c, t + 1, 0.35);
  },
  faces: { cindrake: [GLARES, SQUEEZED] },
};

/** Shot 31: two more light shoves; then Voltkit is there, and the box hardly
 *  moves: Cindrake's feet slip. It takes the shout for the butter's, and
 *  after one look at the lid it pushes harder, and the box goes again. */
const LIGHT: Shoves = { from: 0, every: 0.27, count: 2 },
  HELD: Shoves = { from: 0.72, every: 0.5, count: 2, far: 0.22 };
/** Seconds after "Stop the box!" begins: its eye opens, it has seen enough, and
 *  it pushes. */
const HEARS = { opens: 0.12, shuts: 0.8, pushes: 0.86 } as const;
const AFTER_30 = aloneAt(99);
const stopsAt = (m: Moment) => m.says(2);
const harder = (m: Moment): Shoves => ({
  ...{ from: stopsAt(m) + HEARS.pushes, every: 0.24, count: 4 },
});
/** Its feet slip back on the flour, a step each, while the box is held. */
const slips = (m: Moment): Shoves => ({
  ...{ from: 0.86, every: 0.25 },
  count: Math.floor((stopsAt(m) + 0.15 - 0.86) / 0.25),
});
const allOf = (t: number, shoves: readonly Shoves[]) =>
  shoves.reduce((sum, it) => sum + (it.far ?? 1) * shovesAt(t, it), 0);
const againstAt = (m: Moment, t = m.t) => allOf(t, [LIGHT, HELD, harder(m)]);
const boxAgainst = (m: Moment, t = m.t) =>
  AFTER_30 - ONE_SHOVE * againstAt(m, t);
const GLIDE = { from: 0.02, turns: 0.42, until: 0.56, floor: 2.05 } as const;
/** Three pictures of its way are its landing: half turned, low. */
const COMES_ROUND = GLIDE.until - 0.11;
/** Along the bench's front, past Cindrake, then up and round to the box's
 *  other end. */
const glidesTo =
  (to: Place) =>
  (t: number): Place => {
    const along = clamp((t - GLIDE.from) / (GLIDE.until - GLIDE.from)),
      round = ease(t, GLIDE.turns - 0.1, GLIDE.until);
    return {
      x: mix(to.x + 2.9, to.x, along ** 0.8),
      y: mix(GLIDE.floor, to.y, round),
      up: mix(0, to.up, round) + 0.3 * Math.sin(Math.PI * round) + 0.03,
    };
  };
const glides = (m: Moment) => glidesTo(holds(boxAgainst(m, GLIDE.until)).at);
/** Its feet run on the spot: each comes forward in the air and slides back. */
const TRAMPLES = { every: 0.42, reach: 7, lifts: 3 } as const;
const trampling = (
  t: number,
  legs: readonly LegPose[] = [],
): readonly LegPose[] =>
  legs.map((leg, i) => {
    const own = (((t / TRAMPLES.every + i / 2) % 1) + 1) % 1,
      comes = ease(own, 0, 0.35),
      slides = ease(own, 0.35, 1);
    return {
      ...leg,
      foot: {
        x: leg.foot.x + TRAMPLES.reach * (comes - slides),
        y: leg.foot.y - TRAMPLES.lifts * bump(own, 0, 0.35),
      },
    };
  });
const stopTheBox: Motion = {
  nears: 0,
  who(m) {
    const { t } = m,
      box = boxAgainst(m),
      strains = [LIGHT, HELD, harder(m)] as const,
      heave = Math.max(...strains.map((it) => heaves(t, it))),
      hears = t - stopsAt(m),
      glares = hears > HEARS.opens && hears < HEARS.shuts,
      pose = holds(box),
      now = glides(m)(t),
      ground = now.y > BENCH.front ? 0 : BENCH.tall,
      lands = bump(t, GLIDE.until - 0.02, GLIDE.until + 0.16),
      resists = givesWay(t, heave);
    return {
      cindrake: {
        ...posed(pushes(box, againstAt(m) + shovesAt(t, slips(m)), glares)),
        act: leansIn(heave),
      },
      voltkit:
        t < GLIDE.until
          ? {
              ...{ anew: true, facing: "left", mood: "determined" },
              // (It comes down turning in to the box, by way of us.)
              ...(t > COMES_ROUND ? { facing: "down" as const } : {}),
              ...{ mouth: "flat", at: { ...now, up: ground } },
              lifted: Math.max(0, now.up - ground),
              ...(t > COMES_ROUND
                ? { arms: both(FRONT.out), tail: TAILS.low }
                : {
                    ...{ legs: tuckedLegs("left"), tail: TAILS.streams },
                    arms: both(SIDE.farReaches, SIDE.reaches),
                  }),
              act(s) {
                if (t > COMES_ROUND) {
                  s.squash(1.08, 0.88);
                  return;
                }
                leansBack(s, -20);
                bows(s, -12);
                s.squash(1.1, 0.92);
              },
            }
          : {
              ...{ ...posed(pose), sways: tailSways(t) },
              legs: trampling(t, pose.legs),
              act(s) {
                s.squash(1 - 0.08 * lands, 1 + 0.06 * lands);
                resists?.(s);
              },
            },
    };
  },
  scene(m, still, ready) {
    const { t } = m,
      box = boxAgainst(m);
    return {
      // (Nearer for that one look at the lid.)
      lens: nearer(
        trucked(still.lens, 0.9 * (box - PUSHED[31])),
        1 + 0.3 * ease(t, stopsAt(m) - 0.45, stopsAt(m) + 0.2),
        { x: 560, y: 1150 },
      ),
      ...(t < GLIDE.until
        ? { things: [], covers: overFlour().covers(ready) }
        : underHeels(ready, box, t, { slides: heavesAny(m), tracks: 4 })),
    };
  },
  over(c, t, _, { lens }) {
    const shot = theShot(31);
    drawGlideStreak(c, lens, t, {
      at: glides(momentAt(shot, linesIn(shot), t)),
      // (Along the floor alone: up and round to the box it would cross
      //  Cindrake's face, as if the lightning struck it.)
      ...{ from: GLIDE.from, until: GLIDE.turns - 0.1 },
    });
    drawFlourFalling(c, t, 0.5);
  },
  faces: { voltkit: [{ mood: "determined" }], cindrake: [GLARES, SQUEEZED] },
};
const heavesAny = (m: Moment) =>
  [LIGHT, HELD, harder(m)].some((it) => heaves(m.t, it) > 0);

/** Shot 33: its heels meet the bench's end and the box stops. Two more shoves,
 *  and all that gives way is its knees. */
const HEELS_HIT = 0.1,
  STILL_SHOVES = [0.9, 1.75] as const,
  SNORTS = { comes: 1.42, from: 1.72 } as const;
const lastBitAt = (t: number) => PUSHED[33] + 0.09 * (1 - clamp(t / HEELS_HIT));
const onlyOne: Motion = {
  nears: 0.05,
  who({ t }) {
    const box = lastBitAt(t),
      heave = Math.max(...STILL_SHOVES.map((at) => bump(t, at, at + 0.34))),
      stops = bump(t, HEELS_HIT, HEELS_HIT + 0.2),
      folds =
        0.5 * ease(t, STILL_SHOVES[0], STILL_SHOVES[0] + 0.2) +
        0.5 * ease(t, STILL_SHOVES[1], STILL_SHOVES[1] + 0.2),
      resists = givesWay(t, heave),
      snorts = snortsAt(box, 1, ease(t, SNORTS.comes, SNORTS.from)),
      pushesOn = leansIn(1.4 * heave);
    return {
      cindrake: {
        ...{ ...snorts, anew: true },
        act(s) {
          snorts.act?.(s);
          pushesOn?.(s);
        },
      },
      voltkit: {
        ...{ ...posed(holdsAtTheFire(box)), sways: tailSways(t) },
        act(s) {
          resists?.(s);
          s.squash(
            1 + 0.05 * folds + 0.05 * stops,
            1 - 0.06 * folds - 0.05 * stops,
          );
        },
      },
    };
  },
  scene: ({ t }, _, ready) =>
    underHeels(ready, lastBitAt(t), t, {
      ...{ slides: t < HEELS_HIT + 0.05, tracks: 1 },
    }),
  over: (c, t, _, { lens }) =>
    drawSnort(c, lens, t - SNORTS.from, { nose: noseOf(PUSHED[33]), way: -1 }),
  faces: { cindrake: [GLARES, SQUEEZED] },
};

export const PUSHING_MOVES: Readonly<Record<number, Motion>> = {
  ...{ 1: shoots, 30: magmaLeap, 31: stopTheBox, 33: onlyOne },
};
