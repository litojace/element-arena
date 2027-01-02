/** Shots 12 and 14: Mossloth, whom nobody asked, and Coilemur, with whom
 *  nobody ever stays. */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { bump, ease, swings } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import { TOO_FRIENDLY } from "../shots/too-friendly";
import { VISITORS } from "../shots/visitors";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";

const NOBODY_ASKED = lineIn(12, "ep3-05-mossloth");
export const BLINKS_ONCE: Clip = {
  shot: shotOf(VISITORS, 12),
  seconds: 2.2,
  moves(t, { who: [mossloth] }) {
    return {
      who: [
        {
          ...{ ...mossloth, says: undefined },
          mouth: saying(NOBODY_ASKED, t, "flat" as const, "gentle"),
          act(s) {
            alive(s, t, 1.1, 1);
            // One blink, as slow as all it does.
            s.shut(blinks(t, [0.14], 0.44));
            tilts(s, 3 * ease(t, 0.95, 1.65));
            // The moss and its leaves still swing from its step in shot 10.
            s.p.wings.rotation += 0.09 * swings(t, -0.12, 6.5, 1.5);
          },
        },
      ],
    };
  },
};

const NOBODY_STAYS = lineIn(14, "ep3-06-coilemur"),
  VISITORS_AT = 0.4,
  NOBODY_AT = 1.3,
  STAYS_AT = 2.65;
export const BEAMS: Clip = {
  shot: shotOf(TOO_FRIENDLY, 14),
  seconds: 3.7,
  moves(t, { who: [coilemur] }) {
    const hop =
        bump(t, VISITORS_AT, VISITORS_AT + 0.3) +
        0.6 * bump(t, VISITORS_AT + 0.34, VISITORS_AT + 0.6),
      // The arms come down with "nobody" and up again with "stays".
      sad = ease(t, NOBODY_AT, NOBODY_AT + 0.3) * (1 - ease(t, 2.3, 2.7)),
      long = 0.05 * hop + 0.02 * bump(t, STAYS_AT, STAYS_AT + 0.4);
    return {
      who: [
        {
          ...{ ...coilemur, says: undefined },
          mouth: saying(NOBODY_STAYS, t, "open" as const, "happy"),
          arms: turning(both(FRONT.up), both(FRONT.shows), sad),
          act(s) {
            alive(s, t, 3, 1);
            tilts(s, -5 * bump(t, 0.3, 1.2) + 7 * sad);
            bows(s, 1.5 * hop);
            s.move(0, -5 * hop);
            s.squash(1 - 0.7 * long, 1 + long);
            s.shut(blinks(t, [1.2, 3.5]));
            s.p.tail.rotation += (0.16 - 0.08 * sad) * Math.sin(t * 13);
          },
        },
      ],
    };
  },
};
