import { INKPURR_SHEET } from "../../sounds/game/inkpurr";
import { LUMIWICK_SHEET } from "../../sounds/game/lumiwick";
import { PRISMELL_SHEET } from "../../sounds/game/prismell";
import { TIDELOTL_SHEET } from "../../sounds/game/tidelotl";
import type { BossSounds } from "../boss-kit";
import { GAME_LEVEL } from "../levels";

/**
 * The bosses of which only the attack a Spire captain borrows is recorded
 * (SPIRE_ELITE_MECHANICS). When a boss's raid is recorded too, it moves to a
 * file of its own.
 */
const { warning, moment } = GAME_LEVEL;

export const TIDELOTL_SOUNDS: BossSounds = {
  sheet: TIDELOTL_SHEET,
  captainOnly: true,
  attacks: {
    bubbles: { warning: { clips: ["bubbles-warn"], db: warning - 1 } },
  },
  moments: {},
  props: { pop: { clips: ["pop-1", "pop-2", "pop-3"], db: -22 } },
};
export const INKPURR_SOUNDS: BossSounds = {
  sheet: INKPURR_SHEET,
  captainOnly: true,
  attacks: {
    // Room: the whole floor whispers.
    hands: {
      warning: { clips: ["hands-warn"], db: warning },
      hit: { clips: ["hands-hit"], db: moment },
    },
  },
  moments: {},
};
export const PRISMELL_SOUNDS: BossSounds = {
  sheet: PRISMELL_SHEET,
  captainOnly: true,
  attacks: {
    // Lane: a glass tapped faster and faster.
    "prism-lance": {
      warning: { clips: ["lance-warn"], db: warning },
      hit: { clips: ["lance-hit"], db: moment },
    },
  },
  moments: {},
};
export const LUMIWICK_SOUNDS: BossSounds = {
  sheet: LUMIWICK_SHEET,
  captainOnly: true,
  attacks: {
    // Lane: wings beating faster and faster.
    "dive-bomb": {
      warning: { clips: ["dive-warn"], db: warning },
      hit: { clips: ["dive-hit"], db: moment },
    },
  },
  moments: {},
};
