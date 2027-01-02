/** Shot 12: Mossloth, whom nobody asked. */
import { alive, blinks } from "../../../engine/acting";
import { ease, swings } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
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
