/** Shot 4: Pyranda lies across the sill, and comes out on mitts and knees: two
 *  pulls, a third that slips, and it lies down for good; the bag comes last.
 *  Voltkit makes room, and waits. */
import { bump, ease, mix } from "../../../engine/time";
import { cord } from "../props/cord";
import { FORTY_FLOORS } from "../shots/forty-floors";
import { BAG_COMES } from "../plan/moments";
import { shotOf, type Clip } from "./clip";
import { lineIn, saying } from "./lines";
import { makesRoom } from "./makes-room";
import { onTheSill } from "./over-the-sill";

/** Its strap: from the bag's neck, from the middle of its foot, to the coat's
 *  back, from where its owner is; in heights. It is taut all the way. */
const STRAP = {
  bag: { x: 0.06, up: 0.19 },
  coat: { x: -0.2, up: 0.24 },
  taut: 1.01,
} as const;
/** The bag hangs on it behind the sill. As its owner drops, it is pulled up over
 *  the edge, tips after the strap, and stays behind the tail's root. */
const OVER_THE_EDGE = { up: 0.03, tips: 30, long: 0.2 } as const,
  ON_THE_SILL = { x: -5.34, y: -2.27 } as const,
  LIES = { x: -5.31, y: -2.16 } as const;
function bagAt(t: number) {
  const { tips, plops } = BAG_COMES,
    falls = ease(t, tips, plops);
  return {
    at: {
      x: mix(ON_THE_SILL.x, LIES.x, falls),
      y: mix(ON_THE_SILL.y, LIES.y, falls),
      up: 0,
    },
    lifted: OVER_THE_EDGE.up * bump(t, tips - 0.06, plops),
    turn:
      OVER_THE_EDGE.tips * bump(t, tips - 0.08, plops) -
      5 * bump(t, plops, plops + 0.24),
    shows: ease(t, tips - OVER_THE_EDGE.long, tips),
  };
}

/** (Made only where it is in the film: climb.ts.) */
export function crawlsOut(): Clip {
  const LINE = lineIn(4, "ep3-02-pyranda-floors"),
    /** At "floors" Voltkit smiles less. */
    SORRY_AT = LINE.at + 1.16;
  return {
    shot: shotOf(FORTY_FLOORS, 4),
    seconds: 3.1,
    faces: {
      voltkit: [
        { from: 0, mood: "normal" },
        { from: SORRY_AT, mood: "worried", plain: true, dims: 0.2 },
      ],
    },
    moves: (t, { who: [pyranda, voltkit] }, { bagOnFloor }) => {
      const { at, lifted, turn, shows } = bagAt(t),
        its = onTheSill(pyranda, t);
      return {
        things: [
          cord(
            { ...at, x: at.x + STRAP.bag.x, up: STRAP.bag.up * shows },
            { x: its.at.x + STRAP.coat.x, y: at.y, up: STRAP.coat.up },
            { taut: STRAP.taut },
          ),
          ...(shows > 0 ? [bagOnFloor(at, turn, { lifted, shows })] : []),
        ],
        who: [
          { ...its, mouth: saying(LINE, t, "small" as const, "hurt") },
          makesRoom(voltkit, t, SORRY_AT),
        ],
      };
    },
  };
}
