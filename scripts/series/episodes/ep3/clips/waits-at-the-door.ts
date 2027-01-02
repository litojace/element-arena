/** Voltkit before the stairs' open door, from its turn in shot 3 to the end of
 *  3b: it looks down the black steps, blinks, leans in, and sees somebody. */
import { alive, blinks } from "../../../engine/acting";
import { both, SIDE } from "../../../engine/arm-poses";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, ease } from "../../../engine/time";
import { bows, leansBack } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { COMES_UP } from "../plan/moments";

/** After its turn its head goes down to the steps. */
const LOOKS_DOWN = { at: [-1.4, -1], by: 5 } as const;

/** So long it is all smiles; then its eyes are open again, on Pyranda. */
export const BEAMS = 0.6;

/** `t`: of shot 3b; before it, in shot 3, less than 0. */
export function waitsAtTheDoor(voltkit: Actor, t: number): Actor {
  const { leans, sees, slips, slaps } = COMES_UP,
    beams = t >= sees && t < sees + BEAMS,
    // Glad; then it is gone again, and Voltkit leans over to see where.
    lost = t >= slips + 0.3 && t < slaps + 0.1,
    saw = t >= sees && !lost,
    bends =
      ease(t, leans, leans + 0.4) * (1 - ease(t, sees, sees + 0.2)) +
      ease(t, slips + 0.3, slips + 0.7) * (1 - ease(t, slaps, slaps + 0.16)),
    backs = bump(t, sees, sees + 0.5) + bump(t, slaps, slaps + 0.4),
    down = ease(t, ...LOOKS_DOWN.at);
  return {
    ...voltkit,
    facing: "left",
    mood: beams ? "happy" : "normal",
    mouth: saw ? "open" : "small",
    tail: swaying(TAILS.pleased, t, saw ? 8 : 3),
    arms: both(SIDE.farHangs, SIDE.hangs),
    act(s) {
      alive(s, t, 3.4, 0.8);
      bows(s, LOOKS_DOWN.by * down * (1 - bends) + 9 * bends);
      leansBack(s, 5 * backs);
      s.shut(blinks(t, [...COMES_UP.blinks, sees + BEAMS]));
    },
  };
}
