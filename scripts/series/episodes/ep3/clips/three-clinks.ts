/** Shot 15: a spoon, an umbrella and a bucket leave their shelf by themselves and
 *  clink on to the tail: small, larger, largest. It knows nothing of it. */
import { alive } from "../../../engine/acting";
import { faceAt, type FaceMark, type FaceTable } from "../../../engine/faces";
import { swung } from "../../../engine/tail-moves";
import { TAILS } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { lands } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import { TO_THE_TAIL } from "../plan/moments";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { steadily, wagging } from "../props/coil-moves";
import { caughtBehind, caughtOn, type Caught } from "../props/long-tail";
import type { RoofThings } from "../props/roof-things";
import { spotOnTail } from "../props/spot-on-tail";
import { spinning } from "../props/tail-spin";
import { fromInside, type Flying } from "../roof/from-inside";
import {
  COILEMUR_OUTSIDE,
  FROM_THE_SHELF,
  ON_THE_SHELF,
  SEEN_FROM_BEHIND,
  type ShelfPlace,
} from "../shots/from-the-shelf";
import { changed } from "./changed";
import type { Clip } from "./clip";
import { swungTail } from "./swinging";

/** How heavy each is: how far the tail dips under it, in heights. */
const DIPS: Readonly<Record<Caught, number>> = {
  ...{ spoon: 0.05, umbrella: 0.09, bucket: 0.17 },
};
const THINGS = Object.keys(TO_THE_TAIL) as Caught[];
/** What of each dip stays: it hangs on it from then on. */
const STAYS_LOW = 0.18;

/** Its tip goes lazily round; each thing that comes pulls it down, and it rises
 *  again. */
function tailAt(t: number): CoilTail {
  const dip = THINGS.reduce((sum, thing) => {
    const { clinks } = TO_THE_TAIL[thing],
      by = DIPS[thing];
    return (
      sum +
      by * 1.5 * swings(t, clinks, 11, 4.2) +
      by * STAYS_LOW * ease(t, clinks, clinks + 0.3)
    );
  }, 0);
  return swungTail(
    spinning(
      wagging(SEEN_FROM_BEHIND, steadily({ far: 7, pace: 0.5 }), t),
      0.75 * t,
      0.55,
    ),
    { right: 0.5 * dip, up: -dip },
  );
}

/** It trembles on the shelf, faster than one can count; the bucket scrapes along
 *  it too. */
const TREMBLES = { turn: 3.2, up: 5, pace: 9, scrapes: 46 } as const;
function onTheShelf(thing: Caught, t: number): ShelfPlace {
  const place = ON_THE_SHELF[thing],
    { trembles, leaves } = TO_THE_TAIL[thing],
    k = ease(t, trembles, leaves),
    at = 2 * Math.PI * TREMBLES.pace * (t - trembles);
  return {
    ...place,
    x: place.x - (thing === "bucket" ? TREMBLES.scrapes * k : 0),
    y: place.y - TREMBLES.up * k * Math.abs(Math.sin(at / 2)),
    turn: place.turn + TREMBLES.turn * k * Math.sin(at),
  };
}
/** Behind it in the air: streaks as long as it is fast. */
const STREAKS = 0.4;
/** On the shelf, or on its way to where the tail has it from then on. */
function notCaughtYet(
  metal: RoofThings["metal"],
  tail: CoilTail,
  t: number,
): Flying[] {
  return THINGS.filter((thing) => t < TO_THE_TAIL[thing].clinks).map(
    (thing) => {
      const { leaves, clinks } = TO_THE_TAIL[thing],
        art = metal[thing],
        from = onTheShelf(thing, Math.min(t, leaves));
      if (t <= leaves) return { art, ...from };
      const [{ along, off, turn }] = caughtBehind(
          caughtOn(metal, (it) => it === thing),
        ),
        spot = lands(
          FROM_THE_SHELF.lens,
          spotOnTail(COILEMUR_OUTSIDE, tail, along, off),
        ),
        to: ShelfPlace = { x: spot.x, y: spot.y, size: spot.size / CM, turn },
        // (Slowly off the shelf, and ever faster.)
        flown = clamp((t - leaves) / (clinks - leaves)),
        k = flown ** 1.9,
        at = (key: keyof ShelfPlace) => mix(from[key], to[key], k);
      return {
        art,
        ...{ x: at("x"), y: at("y"), size: at("size"), turn: at("turn") },
        // (Out of the lamp's light into the night, all along the way.)
        night: ease(flown, 0.1, 0.9),
        from: [
          (from.x - to.x) * STREAKS * k,
          (from.y - to.y) * STREAKS * k,
        ] as const,
      };
    },
  );
}

/** Their eyes go down to what moves, and with it to the tail. */
const follows = (mood: FaceMark["mood"], late: number): FaceMark[] => [
  { from: 0, mood, gaze: "left" },
  ...THINGS.flatMap((thing): FaceMark[] => [
    {
      ...{ from: TO_THE_TAIL[thing].trembles + 0.1 + late, mood },
      ...{ gaze: "down-left", sudden: true },
    },
    {
      ...{ from: TO_THE_TAIL[thing].clinks + late, mood, gaze: "left" },
      sudden: true,
    },
  ]),
];
const FACES = {
  voltkit: follows("normal", 0.06),
  pyranda: follows("worried", 0),
} as const satisfies FaceTable;
const gazeOf = (who: keyof typeof FACES, t: number) =>
  faceAt(t, FACES[who]).face.gaze;
/** They start at each clink. */
const startAt = (t: number, late: number) =>
  THINGS.reduce((sum, thing, i) => {
    const at = TO_THE_TAIL[thing].clinks + late;
    return sum + (0.6 + 0.2 * i) * bump(t, at, at + 0.22);
  }, 0);

export const THREE_CLINKS: Clip = {
  shot: FROM_THE_SHELF,
  seconds: 2.64,
  faces: FACES,
  moves(t, { who }, { metal }) {
    const tail = tailAt(t),
      on = caughtOn(metal, (thing) => t >= TO_THE_TAIL[thing].clinks);
    return {
      who: changed(who, {
        coilemur: {
          before: [coilTail(tail), stuckOn(tail, caughtBehind(on))],
          act(s) {
            alive(s, t, 2.1, 1);
            s.p.head.rotation += 0.07 * Math.sin(t * 5.2);
          },
        },
        pyranda: {
          gaze: gazeOf("pyranda", t),
          tail: {
            ...swung(TAILS.low, 24 * startAt(t, 0.03)),
            fire: 0.4 + 0.7 * startAt(t, 0),
          },
          act(s) {
            alive(s, t, 1.6, 1);
            s.move(0, -3 * startAt(t, 0.03));
          },
        },
        voltkit: {
          gaze: gazeOf("voltkit", t),
          act(s) {
            alive(s, t, 1.9, 0.6);
            s.squash(1 + 0.02 * startAt(t, 0.08), 1 - 0.03 * startAt(t, 0.08));
          },
        },
        mossloth: { act: (s) => alive(s, t, 3, 1) },
      }),
      before: fromInside(notCaughtYet(metal, tail, t)),
    };
  },
};
