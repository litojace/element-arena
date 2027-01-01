/**
 * The films' Voltkit in Rainy Day: the game's own coat, collar and cuffs, but
 * no rain hat, so that its goggles stay on its forehead. Only for a page that
 * asks for it: the game's skin stays as it is.
 */
import { RIG_BOUNDS } from "../../../../../apps/client/src/animation/rig-bounds.data";
import { SKIN_ART } from "../../../../../apps/client/src/skins/skin-art";
import {
  offerTailored,
  tailoredFor,
} from "../../../../../apps/client/src/skins/tailored/preview";

const SKIN = "voltkit-rainy-day";

/** The coat's crops were measured with the hat on, in the goggles' layer: to
 *  them goes the crop of its own goggles, or the far glass is cut off. */
function cropItsGoggles() {
  const { looks } = RIG_BOUNDS,
    own = looks.voltkit,
    inCoat = looks[`voltkit~${SKIN}`];
  for (const [view, parts] of Object.entries(inCoat))
    parts.flame = own[view].flame;
}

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
  cropItsGoggles();
}
