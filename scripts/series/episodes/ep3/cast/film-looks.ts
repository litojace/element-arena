/** What the four wear on the film's own rigs (engine/looks.ts), and what their
 *  coats are sewn of, as the game has them (skins/tailored/rainy-day). */
import type { CharacterId } from "@arena/shared";
import { rubber } from "../../../../../apps/client/src/skins/tailored/rainy-day/props/rubber";
import type { Looks } from "../../../engine/looks";
import { wearsCoat } from "../../../engine/on-its-torso";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Sleeve } from "../../../props/sleeve";
import type { CoatCloth } from "../props/soft-coat";
import { LOOKS } from "./dressed";
import { takeOffVoltkitsHat } from "./voltkit-coat";
import { takeOffCoat } from "./without-coat";

const YELLOW = rubber("#ffd23f", "#c07a14");
const SLEEVES: Partial<Record<CharacterId, Sleeve>> = {
  voltkit: { cloth: YELLOW, turned: rubber("#2f6fb8", "#173a72") },
  pyranda: { cloth: rubber("#e8443a", "#961c26"), turned: YELLOW },
  mossloth: { cloth: rubber("#8fc7e8", "#4a7ea8") },
};

/** The coats the film draws itself (props/soft-coat.ts). */
const SOFT_COATS: Partial<Record<CharacterId, CoatCloth>> = {
  pyranda: {
    cloth: rubber("#e8443a", "#961c26"),
    lining: YELLOW,
    ink: "#4a1410",
  },
};

export const hasSoftCoat = (id: CharacterId) => id in SOFT_COATS;
/** The one it has on just now, if any. */
export const coatOn = (studio: Studio, p: Placed) =>
  wearsCoat(studio, p) ? SOFT_COATS[p.id] : undefined;

let hatless = false;
export function filmLooks(): Looks {
  // (Once: a second time there is no hat and no coat left to take off.)
  if (!hatless) {
    takeOffVoltkitsHat();
    for (const who of Object.keys(SOFT_COATS))
      takeOffCoat(LOOKS[who as "pyranda"]);
  }
  hatless = true;
  return Object.fromEntries(
    Object.entries(LOOKS).flatMap(([who, skin]) =>
      skin
        ? [[who, { skin, stage: 1, sleeve: SLEEVES[who as CharacterId] }]]
        : [],
    ),
  );
}
