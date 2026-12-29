/** Shot 15: a bucket, an umbrella and a spoon leave the room by themselves and
 *  clink on to the tail, one after another. */
import { alive } from "../../../engine/acting";
import type { Picture } from "../../../engine/paint";
import { bump, clamp, mix, swings } from "../../../engine/time";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import type { RoofThings } from "../props/roof-things";
import { fromInside, type Flying } from "../roof/from-inside";
import { FROM_THE_SHELF, WAITS } from "../shots/from-the-shelf";
import { changed } from "./changed";
import type { Clip } from "./clip";
import { CLINKS } from "../plan/moments";

/** How it lies in the air, in pixels of the frame, a cm, and degrees. */
type Place = Pick<Flying, "x" | "y" | "size" | "turn">;
interface Flight {
  thing: "bucket" | "umbrella" | "spoon";
  /** When it leaves its place, and when it clinks. */
  leaves: number;
  lands: number;
  from: Place;
  to: Place;
  /** Where that is on the tail. */
  along: number;
  off?: readonly [number, number];
}
/** (Every `to` is where `along` is in the picture.) */
const FLIGHTS: readonly Flight[] = [
  {
    ...{ thing: "bucket", leaves: -0.12, lands: CLINKS.bucket },
    from: { x: 800, y: 1330, size: 8.6, turn: -30 },
    to: { x: 480, y: 960, size: 4.4, turn: 14 },
    ...{ along: 0.3, off: [4, -20] },
  },
  {
    ...{ thing: "umbrella", leaves: 0.36, lands: CLINKS.umbrella },
    from: { x: 1240, y: 1160, size: 7.4, turn: -66 },
    to: { x: 536, y: 930, size: 4.4, turn: -40 },
    along: 0.6,
  },
  {
    ...{ thing: "spoon", leaves: 0.84, lands: CLINKS.spoon },
    from: { x: 1200, y: 1260, size: 7, turn: -10 },
    to: { x: 598, y: 890, size: 4.4, turn: -58 },
    along: 0.86,
  },
];

/** Behind it in the air: streaks as long as it is fast. */
const STREAKS = 0.4;
function inTheAir(
  { leaves, lands, from, to }: Flight,
  art: Picture,
  t: number,
): Flying[] {
  if (t <= leaves || t >= lands) return [];
  const k = clamp((t - leaves) / (lands - leaves)) ** 1.8,
    at = (key: keyof Place) => mix(from[key], to[key], k);
  return [
    {
      art,
      ...{ x: at("x"), y: at("y"), size: at("size"), turn: at("turn") },
      from: [(from.x - to.x) * STREAKS, (from.y - to.y) * STREAKS],
    },
  ];
}
/** Each clink runs through the tail, the most at its tip. */
function jolted(t: number): CoilTail {
  const jolt = FLIGHTS.reduce(
      (sum, { lands }) => sum + swings(t, lands, 24, 7),
      0,
    ),
    last = WAITS.spine.length - 1;
  return {
    ...WAITS,
    spine: WAITS.spine.map(([x, y, half], i) => {
      const k = (i / last) ** 1.5;
      return [x - 6 * jolt * k, y + 4 * jolt * k, half] as const;
    }),
  };
}
const artOf = (metal: RoofThings["metal"], { thing }: Flight) => metal[thing];

export const THREE_CLINKS: Clip = {
  shot: FROM_THE_SHELF,
  seconds: 1.7,
  moves(t, { who }, { metal }) {
    const tail = jolted(t),
      on = FLIGHTS.filter(({ lands }) => t >= lands),
      start = (after: number) =>
        FLIGHTS.reduce(
          (sum, { lands }) => sum + bump(t, lands + after, lands + after + 0.2),
          0,
        );
    return {
      who: changed(who, {
        coilemur: {
          before: [
            coilTail(tail),
            stuckOn(
              tail,
              on.map((it) => ({
                ...{ art: artOf(metal, it), along: it.along, off: it.off },
                turn: it.to.turn,
              })),
            ),
          ],
          act(s) {
            alive(s, t, 2.1, 1);
            s.move(0, -2 * start(0));
          },
        },
        pyranda: {
          act(s) {
            alive(s, t, 1.6, 1);
            s.move(0, -2.6 * start(0.05));
          },
        },
        voltkit: {
          act(s) {
            alive(s, t, 1.9, 0.6);
            s.squash(1 + 0.02 * start(0.03), 1 - 0.03 * start(0.03));
          },
        },
        mossloth: { act: (s) => alive(s, t, 3, 1) },
      }),
      before: fromInside(
        FLIGHTS.flatMap((it) => inTheAir(it, artOf(metal, it), t)),
      ),
    };
  },
};
