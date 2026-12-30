/** Shots 51 to 54: the tail lets go of everything, the box too; the hat goes
 *  back on; and the tail shoots straight up. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease, mix, swings } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import { coilTail } from "../props/coil-tail";
import { hatOn, hatOnItsWay } from "../props/hat-on";
import type { RoofThings } from "../props/roof-things";
import { resting, restsAt } from "../roof/on-ground";
import { shadowUnder, upright, type Thing } from "../roof/placed-art";
import {
  BOLT_UPRIGHT,
  hatOnFloor,
  LET_GO,
  LET_GO_SHADOW,
  MORNING_SHOTS,
  QUILT,
  SHAKEN,
  type Metal,
} from "../shots/morning";
import { changed } from "./changed";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";
import { lineIn, saying } from "./lines";
import { swungTail } from "./swinging";
import { tailBetween } from "./tail-between";
import { LANDINGS } from "../plan/moments";

/** It breathes in, and shakes once. */
const BREATHES = [0.02, 0.38] as const,
  SHAKES_AT = 0.4;
/** Where each thing sits on the tail, and when it leaves and lands. */
const FLIGHTS: Record<
  keyof Metal,
  { x: number; up: number; turn: number; leaves: number; lands: number }
> = {
  bucket: { x: 7.44, up: 0.2, turn: 14, leaves: 0.46, lands: LANDINGS.bucket },
  umbrella: {
    x: 7.38,
    up: 0.36,
    turn: 16,
    leaves: 0.5,
    lands: LANDINGS.umbrella,
  },
  spoon: { x: 7.56, up: 0.26, turn: 38, leaves: 0.54, lands: LANDINGS.spoon },
  bell: { x: 7.6, up: 0.18, turn: 12, leaves: 0.5, lands: LANDINGS.bell },
};
const flying = (metal: Metal, t: number, sways: number): Thing[] =>
  LET_GO.map(({ thing, falls, lies, ...to }) => {
    const from = FLIGHTS[thing],
      k = Math.min(
        1,
        Math.max(0, (t - from.leaves) / (from.lands - from.leaves)),
      ),
      high = falls.up,
      rests = restsAt(metal[thing], lies.turn),
      hops = 0.05 * bump(t, from.lands, from.lands + 0.16),
      up =
        k < 1
          ? mix(from.up, rests, k) + high * 4 * k * (1 - k) * 0.8
          : rests + hops,
      at = {
        x: mix(from.x + (k ? 0 : sways), to.x, k),
        y: mix(0.02, to.y, k),
        up,
      };
    if (t >= from.lands)
      return (lens) =>
        resting(lens, metal[thing], {
          ...{ who: thing, spot: at, turn: lies.turn, shadow: LET_GO_SHADOW },
          lifted: hops,
        });
    const turn = mix(from.turn, lies.turn + (lies.turn < 0 ? -360 : 360), k);
    return (lens) => [
      ...(k ? [shadowUnder(lens, at, LET_GO_SHADOW)] : []),
      upright(lens, metal[thing], { at, turn }),
    ];
  });
const SHAKES_IT_OFF: Clip = {
  shot: shotOf(MORNING_SHOTS, 51),
  seconds: 1.4,
  moves(t, { who }, { hat, metal }) {
    const breath = ease(t, ...BREATHES) * (1 - ease(t, SHAKES_AT, 0.55)),
      shake = swings(t, SHAKES_AT, 13, 4),
      tail = swungTail(SHAKEN, { right: 0.16 * shake, up: 0.1 * breath });
    return {
      things: [QUILT, ...flying(metal, t, 0.16 * shake), hatOnFloor(hat)],
      who: changed(who, {
        mossloth: { act: (s) => alive(s, t, 1.1, 0.9) },
        voltkit: {
          tail: swaying(TAILS.pleased, t, 6),
          act: (s) => alive(s, t, 3.2, 0.8),
        },
        coilemur: {
          behind: [coilTail(tail)],
          act(s) {
            s.squash(1 - 0.03 * breath, 1 + 0.06 * breath);
            tilts(s, 8 * shake);
            alive(s, t, 2, 0.5);
          },
        },
        pyranda: {
          tail: swaying(TAILS.pleased, t, 6),
          act(s) {
            alive(s, t, 4, 0.8);
            // It starts at the bucket.
            s.move(0, -2 * bump(t, 0.92, 1.12));
          },
        },
      }),
    };
  },
};

const COME_BACK = lineIn(52, "ep3-23-coilemur");
const HANDS_IT_BACK: Clip = {
  shot: shotOf(MORNING_SHOTS, 52),
  seconds: 3.3,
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
          behind: [
            coilTail(
              swungTail(SHAKEN, { right: 0, up: 0.03 * Math.sin(t * 5) }),
            ),
          ],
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

const TEN_MINUTES = lineIn(53, "ep3-24-voltkit"),
  PUTS_ON = [0.3, 0.78] as const;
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
  seconds: 4,
  faces: { voltkit: [{ from: 0, mood: "gentle", gaze: "down" }] },
  moves(t, { who }, { hat }) {
    const k = ease(t, ...PUTS_ON),
      lands = hop(t, PUTS_ON[1] - 0.05, PUTS_ON[1] + 0.2),
      hangs = ease(t, 0.95, 1.25);
    return {
      who: changed(who, {
        coilemur: {
          act(s) {
            alive(s, t, 2, 0.6);
            s.shut(blinks(t, [1.1, 2.9]));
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
            s.p.head.y += 1.8 * lands;
            s.shut(Math.max(lands, blinks(t, [2.2, 3.5])));
          },
        },
      }),
    };
  },
};

const SHOOTS = [0.12, 0.34] as const;
const BOLT_UP: Clip = {
  shot: shotOf(MORNING_SHOTS, 54),
  seconds: 1.2,
  faces: { coilemur: [{ from: 0, mood: "happy" }] },
  moves(t, { who }) {
    const up = ease(t, ...SHOOTS),
      over = 0.1 * swings(t, SHOOTS[1] - 0.04, 13, 5);
    return {
      who: changed(who, {
        voltkit: { act: (s) => alive(s, t, 3.2, 0.7) },
        coilemur: {
          behind: [coilTail(tailBetween(SHAKEN, BOLT_UPRIGHT, up + over))],
          mood: t < SHOOTS[0] ? "happy" : "surprised",
          mouth: t < SHOOTS[0] ? "shut" : "open",
          arms: turning(both(FRONT.hangs), both(FRONT.startled), up),
          act(s) {
            alive(s, t, 2, 0.6);
            const leaps = hop(t, SHOOTS[0], 0.5);
            s.move(0, -5 * leaps);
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
