/** What the cast wears in episode 4 (engine/looks.ts): all their own fur, only
 *  Pyranda its Fireside Knit, its sleeves of the game's own wool. */
import { fabric } from "../../../../../apps/client/src/skins/tailored/fabric";
import type { Looks } from "../../../engine/looks";
import { KNIT, takeOffTheMug } from "./pyranda-knit";

let freed = false;
export function lakeLooks(): Looks {
  // (Once: a second time there is no mug left to take off.)
  if (!freed) takeOffTheMug();
  freed = true;
  return {
    pyranda: {
      ...{ skin: KNIT, stage: 1 },
      sleeve: {
        cloth: fabric("cotton", "#f6e2c4", {
          light: "#fffaf0",
          deep: "#b98d68",
        }),
        turned: fabric("cotton", "#a63f24", {
          light: "#f0916a",
          deep: "#66200f",
        }),
      },
    },
  };
}
