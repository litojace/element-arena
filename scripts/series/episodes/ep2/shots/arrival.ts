/** Outside, evening: they come to the bakery that says CLOSED. Shot 3. */
import { both, FRONT, SIDE, arm, strides } from "../../../engine/arm-poses";
import type { FontUrls } from "../../../engine/fonts";
import { loadFonts } from "../../../engine/fonts";
import { TAILS } from "../../../engine/tail-poses";
import { AT_THE_DOOR, createStreet } from "../bakery/street";
import { createActors, SHEET, type Actor } from "../cast/actors";

import { facesOf } from "./posed";

/** A champion's height, in the street's units: the door is for bakers. */
export const TALL = 100;
const spot = (x: number, y: number) => ({ x, y, up: 0 });
/** Where in the street: across, and down to its feet. */
export const WHO: readonly Actor[] = [
  {
    ...{ id: "mossloth", facing: "left", mood: "normal", mouth: "shut" },
    ...{ at: spot(424, 834), arms: strides("mossloth", 0.5) },
  },
  {
    ...{ id: "voltkit", facing: "up", mood: "normal", at: spot(234, 812) },
    ...{ box: { onHead: true, tip: 2 }, arms: both(FRONT.up, FRONT.hangs) },
    tail: TAILS.low,
  },
  {
    ...{ id: "pyranda", facing: "left", mood: "worried", mouth: "small" },
    ...{ at: spot(326, 842), tail: TAILS.low, bag: true },
    arms: [arm("armL", SIDE.farHangs)],
  },
];

export async function openArrival(fonts: FontUrls) {
  await loadFonts(fonts);
  const street = await createStreet(),
    actors = await createActors(
      WHO.map(({ id }) => id),
      facesOf(WHO),
    );
  actors.settle(WHO);
  return {
    /** With the door so far open, 0 to 1; whoever moves is told by `who`,
     *  `since` seconds after they settled. */
    picture(
      doorOpen: number,
      { who = WHO, since = 0 }: { who?: readonly Actor[]; since?: number } = {},
    ) {
      actors.stand(who, since);
      return street.picture({
        view: AT_THE_DOOR,
        doorOpen,
        stand(c) {
          for (const { id, at } of who) {
            c.fillStyle = "rgba(20,8,30,.34)";
            c.beginPath();
            c.ellipse(at.x, at.y, TALL * 0.3, TALL * 0.055, 0, 0, 7);
            c.fill();
            for (const layer of actors.layersOf(id))
              c.drawImage(
                layer,
                ...([
                  at.x - (SHEET.wide / 2) * TALL,
                  at.y - SHEET.foot * TALL,
                  SHEET.wide * TALL,
                  SHEET.high * TALL,
                ] as const),
              );
          }
        },
      });
    },
  };
}
