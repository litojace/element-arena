/**
 * The film's Pyranda in Fireside Knit: the game's own sweater, trousers and
 * bobble hat, but no mug of cocoa, so that its paws are free. Only for a page
 * that asks for it: the game's skin stays as it is.
 */
import {
  offerTailored,
  tailoredFor,
} from "../../../../../apps/client/src/skins/tailored/preview";
import type { Kit } from "../../../../../apps/client/src/skins/tailored/types";
import { cutGroup } from "./cut-group";

export const KNIT = "pyranda-fireside-knit";
const MUG = '<g data-held-up="1"><g data-prop="mug">';

export function takeOffTheMug() {
  const costume = tailoredFor(KNIT);
  if (!costume) throw new Error(`Cast: the game has no ${KNIT}`);
  offerTailored(KNIT, {
    ...costume,
    // (Its own chestnut comes back with that, and the film takes it off.)
    heldOff: undefined,
    dress: (view) => {
      const { armR, ...rest } = costume.dress(view);
      if (!armR?.under || view.dir === "up") return { ...rest, armR };
      const under = armR.under;
      return {
        ...rest,
        armR: { ...armR, under: (k: Kit) => cutGroup(under(k), MUG) },
      };
    },
  });
}
