/** Shot 24: "...Run." Both still; their eyes meet; a whisper; and
 *  both look where they came from. Coilemur is as happy as before. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, SIDE, turning } from "../../../engine/arm-poses";
import { ease, mix } from "../../../engine/time";
import type { TailPose } from "../../../engine/tail-chain";
import { TAILS } from "../../../engine/tail-poses";
import { earsBack, leansBack, tilts } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { SAYS_RUN } from "../plan/moments";
import { HANGS_ON_TAIL } from "../shots/hangs-on-tail";
import { shotOf, type Clip } from "./clip";
import { FOREVER_WAVES } from "./forever";
import { lineIn, saying } from "./lines";
import { idles, stuck } from "./stuck";
import { inWaves } from "./tail-tells";
import { tailRound, turnsThrough, UP_BEHIND } from "./turns-round";

const RUN = lineIn(24, "ep3-n5-voltkit-run-1"),
  { looks: LOOKS, dares: DARES, turns: TURNS } = SAYS_RUN;
const TURN = Math.PI * 2;
/** Its tail hangs, and winds itself up under it, like a spring. */
const HANGS = [-30, -52, -70, -78, -60],
  WOUND = [-30, -62, -96, -128, -140];
const windsUp = (k: number): TailPose => ({
  bends: HANGS.map((it, i) => mix(it, WOUND[i], k)),
  edge: 0,
});
/** Its feet run already, on nothing. */
const runsOnAir = (t: number) =>
  ease(t, TURNS, TURNS + 0.12) * Math.sin(TURN * 4.5 * (t - TURNS));

export const SAYS_RUN_CLIP: Clip = {
  shot: shotOf(HANGS_ON_TAIL, 24),
  seconds: 1.6,
  faces: {
    pyranda: [{ from: 0, mood: "determined" }],
    voltkit: [
      { from: 0, mood: "worried", gaze: "right" },
      { from: 0, mood: "worried", gaze: "down-left" },
    ],
  },
  moves(t, { who }, { metal }) {
    const { swingAt, kicks } = idles(t),
      off = ease(t, TURNS, TURNS + 0.1),
      turned = t > TURNS + 0.05,
      turns = turnsThrough(t, TURNS + 0.05, -1);
    return {
      who: [
        ...stuck(metal, t, {
          ...{ swingAt, kicks: mix(kicks, 1.5 * runsOnAir(t), off) },
          // (The waves of FOREVER go on, softer.)
          tailAt: (at) => inWaves(at, { ...FOREVER_WAVES, far: 7, from: -1.2 }),
          coilemur: {
            ...{ mood: "happy", gaze: undefined },
            arms: both(FRONT.shows),
            act: (s) => alive(s, t, 2.1, 0.8),
          },
          voltkit: {
            gaze: t < LOOKS ? "right" : turned ? "down-left" : "left",
            mouth: saying(RUN, t, "small" as const),
            tail: windsUp(ease(t, DARES, TURNS + 0.25)),
            act(s) {
              tilts(s, 5 - 11 * ease(t, LOOKS, LOOKS + 0.16) - 4 * off);
              s.shut(blinks(t, [LOOKS - 0.06], 0.16));
            },
          },
        }),
        ...who
          .filter(({ id }) => id === "pyranda")
          .map((it): Actor => ({
            ...it,
            facing: (
              { before: "right", front: "down", after: "left" } as const
            )[turns.shows],
            mouth: "small",
            mood: t < DARES ? "worried" : "determined",
            // (Blown back already, though nobody runs yet.)
            tail: tailRound(t, TURNS + 0.05, {
              ...{
                before: TAILS.stiff,
                after: TAILS.stiff,
                through: true,
                comes: 0.3,
              },
              rolled: UP_BEHIND,
              fire: mix(0.7, 1.4, ease(t, 0.6, DARES)),
            }),
            before: turns.before,
            arms:
              turns.shows === "front"
                ? both(FRONT.hangs)
                : turns.shows === "after"
                  ? turning(
                      both(SIDE.farHangs, SIDE.hangs),
                      both(SIDE.farReaches, SIDE.behind),
                      ease(t, TURNS + 0.05, TURNS + 0.25),
                    )
                  : it.arms,
            act(s) {
              alive(s, t, 3, 1);
              earsBack(s, 0.28 * ease(t, DARES - 0.1, DARES + 0.1));
              leansBack(s, turned ? -6 * ease(t, TURNS, TURNS + 0.25) : 0);
              s.shut(blinks(t, [LOOKS + 0.02], 0.16));
              turns.act(s);
            },
          })),
      ],
    };
  },
};
