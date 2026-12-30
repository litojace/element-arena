/** Shot 60: Coilemur's tail pulls the keys, and Shadopus after them, out from
 *  under the tank; it clamps on to the vent pipe, and that holds. */
import { alive } from "../../../engine/acting";
import { both, SIDE, turning } from "../../../engine/arm-poses";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { HEAP_CLASPS, HEAP_FOLLOWS, KEYS_FLY } from "../plan/moments";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { roundThePipe } from "../props/round-the-pipe";
import { scaled } from "../props/scaled";
import { VENT_PIPE } from "../roof-map";
import { upright, type Thing } from "../roof/placed-art";
import {
  BY_THE_PIPE,
  byThePipe,
  KEYS_SIZE,
  keysOnTip,
  PULLS_KEYS,
  SECOND_VISITOR,
} from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";

/** Coilemur comes round the tank, from the back on our right. */
const COMES_ROUND = { until: 0.3, x: 3.7, y: -2.2 } as const;
/** In the dark under the tank, and where the tail's tip is. */
const UNDER = { x: 1.8, y: -1.05, up: 0.12 } as const,
  TIP = { x: 5, y: -0.42, up: 0.36 } as const;

/** Wound up: it whirls, the most at its tip, and then holds still. */
function whirls(t: number): CoilTail {
  const far = 11 * ease(t, 0, 0.12) * (1 - ease(t, 0.7, 0.95)),
    last = PULLS_KEYS.spine.length - 1;
  return {
    ...PULLS_KEYS,
    spine: PULLS_KEYS.spine.map(([x, y, half], i) => {
      const k = (i / last) ** 1.6;
      return [
        x + k * far * Math.cos(t * 30),
        y + k * far * Math.sin(t * 30),
        half,
      ] as const;
    }),
  };
}

function comesRound(t: number): Actor["at"] {
  const k = ease(t, 0, COMES_ROUND.until);
  return {
    x: mix(COMES_ROUND.x, BY_THE_PIPE.x, k),
    y: mix(COMES_ROUND.y, BY_THE_PIPE.y, k),
    up: 0.1 * bump(t, 0.02, COMES_ROUND.until),
  };
}

export const HIDES_BEHIND_PIPE: Clip = {
  shot: shotOf(SECOND_VISITOR, 60),
  seconds: 3.3,
  moves(t, _, ready) {
    const { keys, badge } = ready.staff,
      tail = whirls(t),
      flown = clamp((t - KEYS_FLY[0]) / (KEYS_FLY[1] - KEYS_FLY[0]), 0, 1) ** 2,
      come = ease(t, ...HEAP_FOLLOWS),
      jolt = swings(t, HEAP_FOLLOWS[1], 16, 6),
      flying: Thing = (lens) =>
        flown <= 0 || flown >= 1
          ? []
          : [
              upright(lens, scaled(keys, KEYS_SIZE), {
                at: {
                  x: mix(UNDER.x, TIP.x, flown),
                  y: mix(UNDER.y, TIP.y, flown),
                  up: mix(UNDER.up, TIP.up, flown) + 0.1 * bump(flown, 0, 1),
                },
                turn: 420 * flown,
              }),
            ];
    return {
      things: [
        roundThePipe(
          { x: mix(0.2, 0.7, come), y: 0 },
          {
            at: {
              x: mix(UNDER.x, VENT_PIPE.x, come),
              y: mix(UNDER.y, VENT_PIPE.y, come) - 0.03 * jolt,
            },
            low: 1 - ease(t, 1.18, 1.58),
            clasped: clamp(
              (t - HEAP_CLASPS[0]) / (HEAP_CLASPS[1] - HEAP_CLASPS[0]),
              0,
              1,
            ),
            open: mix(0.8, 1.25, ease(t, 1.38, 1.78)),
          },
        ),
        flying,
      ],
      who: [
        byThePipe(ready, {
          ...{ facing: "left", mood: "happy", mouth: "open" },
          at: comesRound(t),
          behind: [
            coilTail(tail),
            stuckOn(tail, [
              ...(flown >= 1 ? [keysOnTip(ready)] : []),
              { art: badge, along: 0.86, turn: 8 },
            ]),
          ],
          arms: turning(
            both(SIDE.farHangs, SIDE.hangs),
            both(SIDE.farReaches, SIDE.reaches),
            ease(t, 1.1, 1.5),
          ),
          act(s) {
            alive(s, t, 3, 1);
            bows(s, -3 - 5 * bump(t, 0.05, 0.6));
            // It hops with joy: somebody came.
            const hops = hop(t, 1.85, 2.15) + hop(t, 2.25, 2.55);
            s.move(0, -4 * hops);
            s.squash(1 - 0.03 * hops, 1 + 0.05 * hops);
          },
        }),
      ],
    };
  },
};
