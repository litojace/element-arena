/** Shot 60: Coilemur's tail pulls the keys, and Shadopus after them, who wants
 *  to keep them. It is dragged along the floor, clamps on to the vent pipe, and
 *  that holds. Shot 62 is its last picture. */
import { alive, blinks } from "../../../engine/acting";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import { ALL_HOLD, ARMS_CLOSE, HEAP_SLIDES, ONE_CLOSES } from "../plan/moments";
import { badgeStuck } from "../props/badge-stuck";
import { roundThePipe } from "../props/round-the-pipe";
import { scaled } from "../props/scaled";
import { spinning } from "../props/tail-spin";
import { VENT_PIPE } from "../roof-map";
import {
  byThePipe,
  KEYS_SIZE,
  PULLS_KEYS,
  SECOND_VISITOR,
} from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";

/** So many turns a second. */
const SPINS = 2.6;
/** It was out from under the tank by so much, beside the pipe, and low. */
const BESIDE = 0.48,
  LOW = 0.55;
/** Its eye: from the keys to the tail, to Coilemur: it understands. */
const LOOKS = [
  { at: 0, x: 0.7, y: 0.75 },
  { at: 0.6, x: 1, y: 0.1 },
  { at: 0.95, x: 1, y: -0.35 },
  { at: 1.3, x: 0.9, y: 0.05 },
  { at: 3.7, x: 0.6, y: 0 },
] as const;
const LOOK_TAKES = 0.16;
const looksAt = (t: number) =>
  LOOKS.reduce(
    (from, { at, x, y }) => {
      const k = ease(t, at, at + LOOK_TAKES);
      return { x: mix(from.x, x, k), y: mix(from.y, y, k) };
    },
    { x: LOOKS[0].x as number, y: LOOKS[0].y as number },
  );
/** One arm goes round the keys; they are pulled out again a little. */
const TAKES = [1.4, 1.85] as const,
  GIVES = [2.2, 2.6] as const;
/** The keys stand toward the tail's tip. */
const TOWARD = -96;

export const HIDES_BEHIND_PIPE: Clip = {
  shot: shotOf(SECOND_VISITOR, 60),
  seconds: 5.3,
  moves(t, _, ready) {
    const slid =
        0.85 * ease(t, ...HEAP_SLIDES) +
        0.15 * ease(t, HEAP_SLIDES[1], ALL_HOLD),
      stands = ease(t, ARMS_CLOSE[0], ARMS_CLOSE[3] + ONE_CLOSES),
      jolts = swings(t, ALL_HOLD, 17, 4),
      tail = spinning(PULLS_KEYS, SPINS * t);
    return {
      state: {
        pipeLeans: 3.4 * ease(t, ALL_HOLD - 0.1, ALL_HOLD + 0.12) + jolts,
      },
      things: [
        roundThePipe(looksAt(t), {
          at: { x: VENT_PIPE.x, y: VENT_PIPE.y + BESIDE * (1 - slid) },
          low: LOW * (1 - stands) - 0.04 * bump(t, 1.3, 1.7),
          arms: ARMS_CLOSE.map((at) => clamp((t - at) / ONE_CLOSES, 0, 1)),
          open:
            mix(0.8, 1.25, ease(t, 0.7, 1.3)) * (1 - blinks(t, [2.05], 0.2)),
          keys: {
            art: scaled(ready.staff.keys, KEYS_SIZE),
            swings: TOWARD + 3 * Math.sin(t * 31) + 5 * Math.sin(t * 7),
            grip: 0.9 * ease(t, ...TAKES) - 0.35 * ease(t, ...GIVES),
          },
          leans: 3.4 * ease(t, ALL_HOLD - 0.1, ALL_HOLD + 0.12) + jolts,
        }),
      ],
      who: [
        byThePipe(ready, {
          behind: badgeStuck(ready.staff.badge, tail),
          act(s) {
            alive(s, t, 3, 1);
            bows(s, -3);
            // It hops with joy: somebody came.
            const hops = hop(t, 1.9, 2.2) + hop(t, 4.3, 4.6);
            s.move(0, -4 * hops);
            s.squash(1 - 0.03 * hops, 1 + 0.05 * hops);
            s.shut(blinks(t, [0.9, 3.2]));
          },
        }),
      ],
    };
  },
};
