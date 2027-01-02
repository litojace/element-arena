/** Shot 18a: what of it is iron feels the pull first. Its goggles tremble and
 *  creep to the right; the nails of the box come up, one after the other; its
 *  eyes go up, then to the right; the box moves too. */
import { alive, blinks } from "../../../engine/acting";
import { ease, swings } from "../../../engine/time";
import { earsBack, tilts } from "../../ep2/cast/leaning";
import type { BoxOnHead } from "../cast/the-box";
import { IRON_TELLS } from "../plan/moments";
import { nailsOut } from "../props/box-nails";
import { creepingGoggles } from "../props/slipped-goggles";
import { WEARS_IRON as STILL } from "../shots/wears-iron";
import type { Clip } from "./clip";

const { trembles: TREMBLES, creeps: CREEPS, nails: NAILS } = IRON_TELLS,
  { looks: LOOKS, moves: MOVES } = IRON_TELLS;
/** In rig units and degrees: how far they shake, and where they creep to. */
const SHAKES = { far: 0.45, turn: 1.4, pace: 8 } as const,
  CREPT = { right: 3.4, turn: 5 } as const;
/** Its eyes: up at the ticking, then after where it all leans. */
const TO_THE_RIGHT = LOOKS + 0.2;
/** In cm and degrees. */
const BOX_MOVES = { slides: 7, tip: 3.5 } as const;

function gogglesAt(t: number) {
  const k = ease(t, CREEPS, 1.1),
    shakes = ease(t, TREMBLES, TREMBLES + 0.1),
    at = 2 * Math.PI * SHAKES.pace * t;
  return creepingGoggles(
    CREPT.right * k + SHAKES.far * shakes * Math.sin(at),
    CREPT.turn * k + SHAKES.turn * shakes * Math.sin(at + 1),
  );
}
function boxAt(t: number): BoxOnHead {
  const k = ease(t, MOVES - 0.06, MOVES + 0.16);
  return {
    ...{ onHead: true, slides: BOX_MOVES.slides * k },
    tip: BOX_MOVES.tip * k,
  };
}
/** Each jumps out, and quivers a little. */
const nailAt = (t: number, from: number) =>
  ease(t, from, from + 0.09) * (1 + 0.16 * swings(t, from + 0.09, 30, 9));

export const WEARS_IRON: Clip = {
  shot: STILL,
  seconds: 1.35,
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: LOOKS, mood: "worried", gaze: "up-right" },
      { from: TO_THE_RIGHT, mood: "normal", gaze: "right" },
    ],
  },
  moves(t, { who: [voltkit] }) {
    const box = boxAt(t),
      looks = ease(t, LOOKS, LOOKS + 0.2);
    return {
      who: [
        {
          ...{ ...voltkit, box },
          before: [
            gogglesAt(t),
            nailsOut(
              box,
              NAILS.map((at) => nailAt(t, at)),
            ),
          ],
          mood: t < LOOKS ? "normal" : t < TO_THE_RIGHT ? "worried" : "normal",
          gaze: t < LOOKS ? undefined : t < TO_THE_RIGHT ? "up-right" : "right",
          act(s) {
            alive(s, t, 3.2, 0.5);
            tilts(s, 2.5 * ease(t, CREEPS, MOVES));
            earsBack(s, 0.2 * looks);
            s.shut(blinks(t, [0.08], 0.16));
          },
        },
      ],
    };
  },
};
