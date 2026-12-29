/** Shot 60: Coilemur's tail pulls the keys, and Shadopus after them, out from
 *  under the tank; it clamps on to the vent pipe, and that holds. */
import { alive } from "../../../engine/acting";
import { both, SIDE, turning } from "../../../engine/arm-poses";
import { bump, clamp, ease, mix, swings } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import { roundThePipe } from "../props/round-the-pipe";
import { VENT_PIPE } from "../roof-map";
import { upright, type Thing } from "../roof/placed-art";
import { CAB_SUNK } from "../shots/cab-sinks";
import {
  boxInCab,
  byThePipe,
  PAST_THE_PIPE,
  PULLS_KEYS,
  PYRANDA_FROM_ASIDE,
  riders,
  SECOND_VISITOR,
} from "../shots/second-visitor";
import { shotOf, type Clip } from "./clip";

/** The keys fly, it comes after them, and its arms close one by one. */
const KEYS = [0.32, 0.62] as const,
  DRAGGED = [0.44, 0.92] as const,
  CLAMPS_AT = 0.86,
  CLAMPED_AT = 1.35;
/** In the dark under the tank, and where the tail's tip is. */
const UNDER = { x: 1.8, y: -1.05, up: 0.12 } as const,
  TIP = { x: 5, y: -0.42, up: 0.36 } as const;
const SUNK = CAB_SUNK.farOff.to;

/** Wound up: it whirls, the most at its tip, and then only trembles. */
function whirls(t: number): CoilTail {
  const far = 11 * ease(t, 0, 0.12) * (1 - ease(t, 0.6, 0.85)),
    trembles = 1.3 * ease(t, 0.6, 0.9),
    last = PULLS_KEYS.spine.length - 1;
  return {
    ...PULLS_KEYS,
    spine: PULLS_KEYS.spine.map(([x, y, half], i) => {
      const k = (i / last) ** 1.6;
      return [
        x + k * (far * Math.cos(t * 30) + trembles * Math.sin(t * 34)),
        y + k * far * Math.sin(t * 30),
        half,
      ] as const;
    }),
  };
}

export const HIDES_BEHIND_PIPE: Clip = {
  shot: shotOf(SECOND_VISITOR, 60),
  seconds: 3.3,
  moves(t, _, ready) {
    const { keys, badge } = ready.staff,
      tail = whirls(t),
      flown = clamp((t - KEYS[0]) / (KEYS[1] - KEYS[0]), 0, 1) ** 2,
      come = ease(t, ...DRAGGED),
      jolt = swings(t, DRAGGED[1], 16, 6),
      flying: Thing = (lens) =>
        flown <= 0 || flown >= 1
          ? []
          : [
              upright(lens, keys, {
                at: {
                  x: mix(UNDER.x, TIP.x, flown),
                  y: mix(UNDER.y, TIP.y, flown),
                  up: mix(UNDER.up, TIP.up, flown) + 0.1 * bump(flown, 0, 1),
                },
                turn: 420 * flown,
              }),
            ];
    return {
      box: boxInCab(SUNK, PAST_THE_PIPE),
      things: [
        roundThePipe(
          { x: mix(0.2, 0.7, come), y: 0 },
          {
            at: {
              x: mix(UNDER.x, VENT_PIPE.x, come),
              y: mix(UNDER.y, VENT_PIPE.y, come) - 0.03 * jolt,
            },
            low: 1 - ease(t, 0.7, 1.1),
            clasped: clamp((t - CLAMPS_AT) / (CLAMPED_AT - CLAMPS_AT), 0, 1),
            open: mix(0.8, 1.25, ease(t, 0.9, 1.3)),
          },
        ),
        flying,
      ],
      who: [
        ...riders(ready, SUNK, PYRANDA_FROM_ASIDE),
        byThePipe(ready, {
          ...{ facing: "left", mood: "happy", mouth: "open" },
          behind: [
            coilTail(tail),
            stuckOn(tail, [
              ...(flown >= 1
                ? [{ art: keys, along: 1, off: [-4, 2] as const, turn: 64 }]
                : []),
              { art: badge, along: 0.86, turn: 8 },
            ]),
          ],
          arms: turning(
            both(SIDE.farHangs, SIDE.hangs),
            both(SIDE.farReaches, SIDE.reaches),
            ease(t, 0.7, 1.1),
          ),
          act(s) {
            alive(s, t, 3, 1);
            bows(s, -3 - 5 * bump(t, 0.05, 0.6));
            // It hops with joy: somebody came.
            const hop = bump(t, 1.35, 1.65) + bump(t, 1.75, 2.05);
            s.move(0, -4 * hop);
            s.squash(1 - 0.03 * hop, 1 + 0.05 * hop);
          },
        }),
      ],
    };
  },
};
