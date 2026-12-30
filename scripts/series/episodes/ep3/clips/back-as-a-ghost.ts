/** Shot 29: it lands as a ghost, a mitt comes out for balance, and there is a
 *  cocoa in it. */
import { alive, blinks } from "../../../engine/acting";
import { arm, FRONT } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import { bump, ease, swings } from "../../../engine/time";
import { tilts } from "../../ep2/cast/leaning";
import { barePaw, ghostSheet, throughSlit } from "../props/ghost-sheet";
import { mugInMitt } from "../props/cocoa";
import { GHOST_COCOA } from "../shots/ghost-cocoa";
import type { Clip } from "./clip";
import { lineIn, saying } from "./lines";

const LANDS_AT = 0.16,
  /** The mitt out, and the mug from paw to mitt. */
  OUT = [0.5, 0.72] as const,
  GIVEN_AT = 0.86,
  /** The box comes sliding over the floor after it, and stops at its side. */
  SLIDE = { at: [0.1, 0.42], far: 1.2 } as const,
  YOU_CAME_BACK = lineIn(29, "ep3-14-coilemur");
/** Far enough out that the steam goes up past its face. */
const OFFERS = arm("armL", FRONT.out);

export const BACK_AS_A_GHOST: Clip = {
  shot: GHOST_COCOA,
  seconds: 3,
  moves(t, { who: [coilemur, ghost], box }, { mug }) {
    const out = ease(t, ...OUT),
      lands = bump(t, LANDS_AT, LANDS_AT + 0.24),
      sways = swings(t, LANDS_AT, 11, 3.4),
      // The mug's weight, for a moment.
      dips = bump(t, GIVEN_AT, GIVEN_AT + 0.3),
      mitt = arm("armR", {
        upper: 30 + 36 * out - 6 * dips,
        fore: 40 + 44 * out - 5 * dips,
      }),
      given = t >= GIVEN_AT;
    return {
      box: box && {
        ...box,
        x: box.x - SLIDE.far * (1 - ease(t, ...SLIDE.at)),
        tilt: 3 * swings(t, SLIDE.at[1], 16, 7),
      },
      who: [
        {
          ...{ ...coilemur, says: undefined },
          mouth: saying(YOU_CAME_BACK, t, "shut" as const),
          arms: [
            given
              ? arm(
                  "armL",
                  between(FRONT.out, FRONT.up, ease(t, GIVEN_AT, 1.3)),
                )
              : OFFERS,
            arm("armR", between(FRONT.hangs, FRONT.up, ease(t, 0.95, 1.3))),
          ],
          before: given ? [] : [mugInMitt(mug, OFFERS)],
          act(s) {
            alive(s, t, 2.1, 0.8);
            tilts(s, -5 * ease(t, 1, 1.4));
            s.move(0, -3 * bump(t, 1.02, 1.3) - 3 * bump(t, 1.5, 1.8));
            s.shut(blinks(t, [2.6]));
          },
        },
        {
          ...ghost,
          at: { ...ghost.at, up: 0.12 * (1 - ease(t, 0, LANDS_AT)) },
          tilt: 5 * sways,
          before: [
            ghostSheet,
            ...(out > 0
              ? [
                  throughSlit(
                    mitt,
                    given ? mugInMitt(mug, mitt) : barePaw(mitt),
                  ),
                ]
              : []),
          ],
          arms: [mitt],
          act: (s) => s.squash(1 + 0.05 * lands, 1 - 0.07 * lands),
        },
      ],
    };
  },
};
