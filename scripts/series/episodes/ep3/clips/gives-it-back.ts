/** Shots 51 to 54: the tail lets go of everything, the box too; the hat goes
 *  back on; and the tail shoots straight up. */
import { alongSpine } from "../../../../../apps/client/src/champion-redesign/kit";
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import type { Picture } from "../../../engine/paint";
import { between } from "../../../engine/skeleton";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import type { Place } from "../../ep2/kitchen/lens";
import { LANDINGS, PLOPS, TAIL_SHAKES } from "../plan/moments";
import { waved } from "../props/coil-moves";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { asWorn, hatOn, hatOnItsWay } from "../props/hat-on";
import { oneEyeShut } from "../props/one-eye-shut";
import type { RoofThings } from "../props/roof-things";
import { resting, restsAt } from "../roof/on-ground";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
import {
  BOLT_UPRIGHT,
  HAT_LIES,
  LET_GO,
  LET_GO_SHADOW,
  MORNING_SHOTS,
  QUILT,
  SHAKEN,
  SLEPT_ON,
  STILL_HELD,
  TAIL_THICK,
  UP,
  type Metal,
} from "../shots/morning";
import { changed } from "./changed";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";
import { tailBetween } from "./tail-between";

/** It breathes in, and its tail shakes once: a wave runs out along the floor,
 *  and it is pulled out from under who sleeps on it. */
const BREATHES = [0.02, 0.38] as const,
  PULLS = [TAIL_SHAKES, 0.86] as const;
/** Up off the floor on its way from one side to the other. */
const WHIPS: CoilTail = {
  spine: [
    [0, 0, 8],
    [-26, -6, 9.6],
    [-52, -30, 10],
    [-64, -66, 10],
    [-58, -104, 10],
    [-34, -134, 10],
    [0, -146, 9.8],
    [30, -134, 9.4],
  ],
  turns: 15,
};
const ART_TALL = RIG_TALL / BODY_ART_IN_RIG,
  /** Its root over the floor, in heights. */
  ROOT_UP = 0.085;
interface Tossed {
  who: string;
  art: Picture;
  from: Place;
  to: { x: number; y: number };
  /** How it is turned at first, and as it lies, in degrees. */
  turns: readonly [number, number];
  leaves: number;
  lands: number;
  /** Over the higher of the two, in heights. */
  high: number;
  layer?: number;
  shadow: readonly [number, number];
}
/** Through the air, and where it comes down; it gives one small hop there. */
function tossed(it: Tossed, t: number): Thing {
  const { art, from, to, leaves, lands } = it,
    [first, last] = it.turns,
    rests = restsAt(art, last),
    k = clamp((t - leaves) / (lands - leaves));
  if (t >= lands) {
    const hops = 0.05 * bump(t, lands, lands + 0.16);
    return (lens) =>
      resting(lens, art, {
        ...{ who: it.who, spot: to, turn: last, shadow: it.shadow },
        ...{ layer: it.layer, lifted: hops },
      });
  }
  const at = {
    x: mix(from.x, to.x, k),
    y: mix(from.y, to.y, k),
    up: mix(from.up, rests, k) + it.high * 4 * k * (1 - k),
  };
  return (lens) => [
    shadowUnder(lens, at, it.shadow),
    upright(lens, art, { at, turn: mix(first, last, k), layer: it.layer }),
  ];
}
/** Where a thing on the tail is, on the roof. */
function onTheTail({
  along,
  off: [right, down],
}: (typeof STILL_HELD)[keyof Metal]): Place {
  const [{ x, y }] = alongSpine(SLEPT_ON.spine, 1, [along, along]);
  return {
    x: UP.coilemur.x + (x + right) / ART_TALL,
    y: UP.coilemur.y - 0.05,
    up: ROOT_UP - (y + down) / ART_TALL,
  };
}
const LEAVES = {
  spoon: 0.44,
  umbrella: 0.47,
  bucket: 0.5,
  bell: 0.56,
} as const;
const flung = (metal: Metal, t: number): Thing[] =>
  LET_GO.filter(({ thing }) => t >= LEAVES[thing]).map(
    ({ thing, x, y, high, turn }) =>
      tossed(
        {
          ...{
            who: thing,
            art: metal[thing],
            from: onTheTail(STILL_HELD[thing]),
          },
          ...{ to: { x, y }, high, shadow: LET_GO_SHADOW },
          turns: [STILL_HELD[thing].turn, turn + (turn < 0 ? -360 : 360)],
          ...{ leaves: LEAVES[thing], lands: LANDINGS[thing] },
        },
        t,
      ),
  );
/** Its hat goes up as it does, and comes down beside it. */
const HAT_LEAVES = 0.56,
  HAT_LANDS = 1.12,
  HAT_ON_HEAD = 0.74;
const hatFalls = (hat: RoofThings["hat"], t: number) =>
  tossed(
    {
      ...{ who: "hat", art: asWorn(hat), to: HAT_LIES.spot },
      from: { x: UP.voltkit.x, y: 0.05, up: HAT_ON_HEAD + TAIL_THICK },
      ...{ turns: [5, HAT_LIES.turn], high: 0.42, layer: 3 },
      ...{ leaves: HAT_LEAVES, lands: HAT_LANDS, shadow: [40, 20] },
    },
    t,
  );
const YET = lineIn(51, "ep3-n8-voltkit-minutes-yet-0"),
  /** One eye, and after its question that one again. */
  PEEPS = [1.14, 1.34] as const,
  VOLTKIT_LEFT_SHUT = oneEyeShut({
    ...{ side: "left", aside: 12, up: 8, half: 5.8 },
  });
const SHAKES_IT_OFF: Clip = {
  shot: shotOf(MORNING_SHOTS, 51),
  seconds: 3.2,
  faces: {
    coilemur: [
      { from: 0, mood: "gentle" },
      { from: 0.95, mood: "gentle", gaze: "left" },
    ],
  },
  moves(t, { who }, { hat, metal }) {
    const breath = ease(t, ...BREATHES) * (1 - ease(t, 0.42, 0.56)),
      shake = swings(t, TAIL_SHAKES, 13, 5),
      pulls = ease(t, ...PULLS),
      // A wave out along it first.
      tail =
        t < TAIL_SHAKES
          ? SLEPT_ON
          : pulls < 0.5
            ? tailBetween(SLEPT_ON, WHIPS, 2 * pulls)
            : tailBetween(WHIPS, SHAKEN, 2 * pulls - 1),
      things = (Object.keys(STILL_HELD) as (keyof Metal)[])
        .filter((thing) => t < LEAVES[thing])
        .map((thing) => ({ ...STILL_HELD[thing], art: metal[thing] }));
    const flies = clamp((t - 0.46) / (PLOPS - 0.46)),
      lands = bump(t, PLOPS, PLOPS + 0.3),
      peeps = ease(t, ...PEEPS),
      tosses = t >= HAT_LEAVES;
    return {
      things: [
        QUILT,
        ...flung(metal, t),
        ...(tosses ? [hatFalls(hat, t)] : []),
      ],
      who: changed(who, {
        mossloth: {
          act(s) {
            alive(s, t, 1.1, 0.9);
            // It is asked, and blinks.
            s.shut(blinks(t, [2.72], 0.34));
          },
        },
        voltkit: {
          at: {
            ...UP.voltkit,
            up: TAIL_THICK * (1 - flies) + 0.24 * 4 * flies * (1 - flies),
          },
          without: peeps > 0 ? ["eyes"] : undefined,
          mouth: saying(
            YET,
            t,
            t > 0.5 && t < PLOPS ? "small" : ("shut" as const),
          ),
          before: [
            ...(peeps > 0 ? [VOLTKIT_LEFT_SHUT] : []),
            ...(tosses ? [] : [hatOn(hat)]),
          ],
          act(s) {
            alive(s, t, mix(2.9, 3.2, peeps), 0.8);
            s.p.head.y += 2.4 * (1 - peeps);
            tilts(s, -5 * (1 - flies) + 2 * peeps);
            s.squash(1 + 0.06 * lands, 1 - 0.08 * lands);
            // (Its one eye is never quite awake.)
            s.shut(1 - 0.72 * peeps);
          },
        },
        coilemur: {
          mood: "gentle",
          gaze: t < 0.95 ? undefined : "left",
          mouth: t < 0.42 ? "small" : "shut",
          behind: [
            ...(things.length ? [stuckOn(tail, things)] : []),
            coilTail(tail),
          ],
          act(s) {
            s.squash(1 - 0.03 * breath, 1 + 0.06 * breath);
            tilts(s, 6 * shake);
            alive(s, t, 2, 0.5);
            s.shut(blinks(t, [1.9]));
          },
        },
        pyranda: {
          tail: swaying(TAILS.pleased, t, 6),
          act(s) {
            alive(s, t, 4, 0.8);
            // It starts at the bucket.
            s.move(0, -2 * bump(t, LANDINGS.bucket, LANDINGS.bucket + 0.2));
            s.shut(blinks(t, [LANDINGS.bucket, 2.2]));
          },
        },
      }),
    };
  },
};

const COME_BACK = lineIn(52, "ep3-23-coilemur");
const HANDS_IT_BACK: Clip = {
  shot: shotOf(MORNING_SHOTS, 52),
  seconds: 3.1,
  moves(t, { who }) {
    const gives = ease(t, 0.1, 0.5),
      nods = bump(t, 2.75, 3.2);
    return {
      who: changed(who, {
        voltkit: {
          tail: swaying(TAILS.pleased, t, 5),
          arms: [
            arm("armL", between(SIDE.farHangs, SIDE.farReaches, gives)),
            {
              ...arm("armR", between(SIDE.hangs, SIDE.offers, gives)),
              layer: "over",
            },
          ],
          act(s) {
            alive(s, t, 3.2, 0.7);
            bows(s, 8 * nods);
            s.shut(blinks(t, [1.4, 2.8], 0.24));
          },
        },
        coilemur: {
          mouth: saying(COME_BACK, t, "shut" as const, "gentle"),
          act(s) {
            alive(s, t, 2, 0.6);
            // "Okay?": its head to one side.
            bows(s, -4 * ease(t, 2.1, 2.5));
            s.shut(blinks(t, [0.4, 2.0], 0.2));
          },
        },
      }),
    };
  },
};

const TEN_MINUTES = lineIn(53, "ep3-n9-voltkit-ten-0"),
  /** It looks at it first, and holds it before its belly while it says so. */
  PUTS_ON = [1.9, 2.4] as const,
  TEN = 2.67;
/** From before its belly, past the side of its head, on to it. */
const putsOn = (hat: RoofThings["hat"], k: number) =>
  k >= 1
    ? hatOn(hat)
    : hatOnItsWay(hat, {
        right: 30 * Math.sin(Math.PI * k),
        over: mix(-54.5, 0, k) + 8 * Math.sin(Math.PI * k),
        turn: 26 * Math.sin(Math.PI * k),
      });
const HAT_BACK_ON: Clip = {
  shot: shotOf(MORNING_SHOTS, 53),
  seconds: 4.2,
  faces: { voltkit: [{ from: 0, mood: "gentle", gaze: "down" }] },
  moves(t, { who }, { hat }) {
    const k = ease(t, ...PUTS_ON),
      lands = hop(t, PUTS_ON[1] - 0.05, PUTS_ON[1] + 0.2),
      hangs = ease(t, 2.5, 2.74),
      proud = ease(t, TEN - 0.08, TEN + 0.1);
    return {
      who: changed(who, {
        coilemur: {
          act(s) {
            alive(s, t, 2, 0.6);
            s.shut(blinks(t, [1.5, 3.1]));
          },
        },
        voltkit: {
          gaze: t < PUTS_ON[0] + 0.1 ? "down" : undefined,
          mouth: saying(TEN_MINUTES, t, "shut" as const, "gentle"),
          tail: swaying(TAILS.low, t, 5),
          before: [putsOn(hat, k)],
          arms: [
            arm(
              "armL",
              between(between(FRONT.belly, FRONT.up, k), FRONT.hangs, hangs),
            ),
            {
              ...arm(
                "armR",
                between(
                  between(FRONT.belly, FRONT.up, k),
                  { upper: 78, fore: 152 },
                  hangs,
                ),
              ),
              layer: "over",
            },
          ],
          act(s) {
            alive(s, t, 3.2, 0.7);
            s.squash(1 + 0.02 * lands, 1 - 0.035 * lands);
            s.p.head.y += 1.8 * lands + 1.2 * (1 - ease(t, 0.5, 0.8));
            // "...TEN minutes!": chin up.
            s.p.head.y -= 2 * proud;
            tilts(s, -4 * proud);
            s.shut(Math.max(lands, blinks(t, [1.2, 3.7])));
          },
        },
      }),
    };
  },
};

/** It lifts wave after wave from its root on, each higher than the last. */
const WAVES = [
    [0.1, 0.34, 0.36],
    [0.38, 0.62, 0.74],
    [0.66, 0.9, 1],
  ] as const,
  SEES_IT = 0.72;
const liftedAt = (t: number) =>
  WAVES.reduce(
    (up, [from, until, to], i) =>
      mix(up, to, ease(t, from, until)) -
      (i < 2 ? 0.05 * bump(t, until, until + 0.14) : 0),
    0,
  );
const BOLT_UP: Clip = {
  shot: shotOf(MORNING_SHOTS, 54),
  seconds: 1.3,
  faces: {
    coilemur: [
      { from: 0, mood: "happy" },
      { from: SEES_IT, mood: "surprised" },
    ],
  },
  moves(t, { who }) {
    const up = ease(t, SEES_IT - 0.1, SEES_IT + 0.14),
      trembles = 5 * ease(t, 0.86, 0.96) * Math.sin(t * 34);
    return {
      who: changed(who, {
        voltkit: { act: (s) => alive(s, t, 3.2, 0.7) },
        coilemur: {
          behind: [
            coilTail(
              waved(
                tailBetween(SHAKEN, BOLT_UPRIGHT, liftedAt(t)),
                (share) =>
                  trembles * share ** 4 +
                  16 * Math.sin(9 * share - 13 * t) * bump(t, 0.05, 1) * share,
              ),
            ),
          ],
          mood: t < SEES_IT ? "happy" : "surprised",
          mouth: t < SEES_IT ? "shut" : "open",
          arms: turning(both(FRONT.hangs), both(FRONT.startled), up),
          act(s) {
            alive(s, t, 2, 0.6);
            const leaps = hop(t, SEES_IT, SEES_IT + 0.34);
            s.move(0, -3 * leaps);
            s.squash(1 - 0.02 * leaps, 1 + 0.03 * leaps);
          },
        },
      }),
    };
  },
};

export const GIVES_IT_BACK: readonly Clip[] = [
  SHAKES_IT_OFF,
  HANDS_IT_BACK,
  HAT_BACK_ON,
  BOLT_UP,
];
