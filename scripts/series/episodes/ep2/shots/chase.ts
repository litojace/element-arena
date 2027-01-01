/** The clue in the flour: shot 29. */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT, turning } from "../../../engine/arm-poses";
import { movedTail } from "../../../engine/tail-moves";
import { tailOf } from "../../../engine/tail-poses";

import { bump, ease } from "../../../engine/time";
import { tilts } from "../cast/leaning";
import { lookingDown } from "../clips/lenses";

import { MOSSLOTH, VOLTKIT_FLOURED, floor } from "../kitchen-map";
import { ALL_LIT } from "../kitchen/evening";
import { drawFlourFalling } from "../kitchen/flour-burst";
import { floorMarks, flourLies } from "./over-flour";
import type { KitchenShot } from "./shot";

/** The sneeze, between a breath in and the still floor. */
/** (On the sound of it: twice in, then out.) */
const CHOO = { from: 2.08, to: 2.62 } as const,
  BREATHES_IN = [0.6, 1.4] as const;
/** The sneeze lays the two leaves on Mossloth's head flat, away from it, and
 *  they come up again; its moss stays as it is. */
const blows = (t: number) =>
  ease(t, CHOO.from + 0.12, CHOO.from + 0.26) *
  (1 - ease(t, CHOO.from + 0.42, CHOO.from + 0.8));
/** Eyes that 28 left in the white, until the rest of them is seen. */
const outOfTheWhite = (t: number) => 1 - ease(t, 0, 0.6);
/** They stand as 28 left them, and come to how they breathe here before more
 *  than their eyes is clearly seen. */
const AS_IN_28 = {
  voltkit: { tilt: -3.9, x: 0, y: -0.2 },
  mossloth: { tilt: 0.6, x: 0.5, y: -0.65 },
} as const;
function goesOnFrom28(s: MoveStage, who: keyof typeof AS_IN_28, t: number) {
  const { tilt, x, y } = AS_IN_28[who],
    left = 1 - ease(t, 0, 0.3);
  tilts(s, tilt * left);
  s.move(x * left, y * left);
}
/** Where the flour in its nose comes out, in units. */
const ITS_NOSE = {
  ...{ x: VOLTKIT_FLOURED.x, y: VOLTKIT_FLOURED.y + 0.3, up: 0.42 },
} as const;
/** (The white before it is seen from here too.) */
export const AT_THE_CLUE = lookingDown(floor(2.1, VOLTKIT_FLOURED.y), {
  ...{ focal: 3130, on: { x: 552, y: 885 } },
});
const clue: KitchenShot = {
  ...{ shot: 29, seconds: 3.1, still: 0.6, livesItself: true },
  cast: ["voltkit", "mossloth"],
  faces: {
    voltkit: [{ from: 0, mood: "surprised" }],
    mossloth: [{ from: 0, mood: "normal" }],
  },
  shows(t, { flour }) {
    const sneezes = bump(t, CHOO.from, CHOO.to),
      [first, second] = BREATHES_IN,
      firstAh = bump(t, first, first + 0.8),
      fills = ease(t, second, CHOO.from - 0.1),
      breath =
        0.6 * firstAh + fills * (1 - ease(t, CHOO.from, CHOO.from + 0.12)),
      // (As the breath leaves they stay shut, until the sneeze shuts them.)
      shuts =
        0.55 * (t < (CHOO.from + CHOO.to) / 2 ? Math.max(breath, fills) : 0);
    return {
      lens: AT_THE_CLUE,
      ...{ ovenOpen: 1, evening: ALL_LIT },
      covers: flourLies(flour, { floor: floorMarks(flour) }),
      dusted: 0.9,
      actors: [
        {
          ...{ id: "voltkit", facing: "down", floured: 1 },
          // (Out of the white of the shot before: its eyes are there already.)
          inWhite: outOfTheWhite(t),
          at: { ...VOLTKIT_FLOURED, up: 0 },
          ...{
            mood: "surprised",
            mouth: sneezes > 0.3 ? "agape" : firstAh > 0.25 ? "small" : "flat",
          },
          arms: turning(
            both(FRONT.hangs),
            both(FRONT.belly),
            ease(sneezes, 0.05, 0.75),
          ),
          tail: movedTail([{ at: -1, pose: tailOf("voltkit", "rests") }], t, {
            sway: (then) => 4 * Math.sin(then * 1.7),
          }),
          act(s) {
            alive(s, t, 2, 0.8);
            goesOnFrom28(s, "voltkit", t);
            s.squash(
              1 + 0.1 * sneezes - 0.03 * breath,
              1 - 0.13 * sneezes + 0.05 * breath,
            );
            s.p.head.y += 4 * sneezes - 1.5 * breath;
            s.shut(
              Math.max(blinks(t, [0.25, 0.9]), ease(sneezes, 0.2, 0.5), shuts),
            );
          },
        },
        {
          ...{ id: "mossloth", facing: "right", mood: "normal" },
          // (Its eye is there too, open since the shot before.)
          inWhite: outOfTheWhite(t),
          ...{ at: { ...MOSSLOTH[0], up: 0 }, mouth: "shut", floured: 1 },
          act(s) {
            alive(s, t, 3, 0.8);
            goesOnFrom28(s, "mossloth", t);
            s.p.flame.rotation += 0.5 * blows(t);
            s.p.flame.scaleY *= 1 - 0.35 * blows(t);
          },
        },
      ],
    };
  },
  over(c, t, { poof }, { lens }) {
    drawFlourFalling(c, t, ease(t, 0.1, 0.6) * (1 - ease(t, 0.7, 2.2)));
    poof(c, lens, ITS_NOSE, t - CHOO.from - 0.13, { wide: 0.75, lasts: 0.7 });
  },
};
export const CHASE: readonly KitchenShot[] = [clue];
