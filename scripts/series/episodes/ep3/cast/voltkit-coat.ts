/**
 * The films' Voltkit in Rainy Day: the game's own coat, collar and cuffs, but
 * no rain hat, so that its goggles stay on its forehead. Only for a page that
 * asks for it: the game's skin stays as it is.
 */
import { SKIN_ART } from "../../../../../apps/client/src/skins/skin-art";
import {
  offerTailored,
  tailoredFor,
} from "../../../../../apps/client/src/skins/tailored/preview";

const SKIN = "voltkit-rainy-day";

export function takeOffVoltkitsHat() {
  const art = SKIN_ART[SKIN],
    costume = tailoredFor(SKIN);
  if (!art || !costume) throw new Error(`Cast: the game has no ${SKIN} coat`);
  // The hat's layer takes off the goggles, which share it.
  SKIN_ART[SKIN] = {
    ...art,
    replaces: art.replaces?.filter((part) => part !== "flame"),
  };
  offerTailored(SKIN, {
    ...costume,
    dress: (view) => {
      const { flame: _hat, ...coat } = costume.dress(view);
      return coat;
    },
  });
}
