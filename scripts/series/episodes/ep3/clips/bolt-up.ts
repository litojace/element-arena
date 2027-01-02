/** Shot 54, left out (plan/left-out.ts): the tail shoots straight up. It does so
 *  in shot 55 now (goodbye.ts). */
import { alive } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { bump, ease, mix } from "../../../engine/time";
import { waved } from "../props/coil-moves";
import { coilTail } from "../props/coil-tail";
import { BOLT_UPRIGHT, MORNING_SHOTS, SHAKEN } from "../shots/morning";
import { changed } from "./changed";
import { shotOf, type Clip } from "./clip";
import { hop } from "./hop";
import { tailBetween } from "./tail-between";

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
export const BOLT_UP: Clip = {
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
