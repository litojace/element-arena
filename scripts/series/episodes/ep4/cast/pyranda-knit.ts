/**
 * The film's Pyranda in Fireside Knit: the game's own sweater, trousers and
 * bobble hat with a round cuff, but no mug of cocoa, so that its paws are free. Only for a page
 * that asks for it: the game's skin stays as it is.
 */
import {
  offerTailored,
  tailoredFor,
} from "../../../../../apps/client/src/skins/tailored/preview";
import type { Kit } from "../../../../../apps/client/src/skins/tailored/types";
import { fabric } from "../../../../../apps/client/src/skins/tailored/fabric";
import { cutGroup } from "./cut-group";
import { withRoundCuff } from "./round-cuff";

export const KNIT = "pyranda-fireside-knit";
/** Its wool, and the line it is drawn with. */
export const WOOL = fabric("cotton", "#f6e2c4", {
  light: "#fffaf0",
  deep: "#b98d68",
});
const INK = "#3e1a10";
const MUG = '<g data-held-up="1"><g data-prop="mug">';

export function dressForFilm() {
  const costume = tailoredFor(KNIT);
  if (!costume) throw new Error(`Cast: the game has no ${KNIT}`);
  offerTailored(KNIT, {
    ...costume,
    // (Its own chestnut comes back with that, and the film takes it off.)
    heldOff: undefined,
    dress: (view) => {
      const { armR, flame, ...dress } = costume.dress(view),
        cap = flame?.over;
      if (!cap) throw new Error(`Cast: ${KNIT} has no cap from ${view.dir}`);
      const rest = {
        ...dress,
        flame: {
          ...flame,
          over: (k: Kit) =>
            withRoundCuff(cap(k), view.dir, { ink: INK, wool: WOOL }),
        },
      };
      if (!armR?.under || view.dir === "up") return { ...rest, armR };
      const under = armR.under;
      return {
        ...rest,
        armR: { ...armR, under: (k: Kit) => cutGroup(under(k), MUG) },
      };
    },
  });
}
