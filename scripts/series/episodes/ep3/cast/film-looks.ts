/** What the four wear on the film's own rigs (engine/looks.ts), and what their
 *  coats are sewn of, as the game has them (skins/tailored/rainy-day). */
import type { CharacterId } from "@arena/shared";
import { rubber } from "../../../../../apps/client/src/skins/tailored/rainy-day/props/rubber";
import type { Looks } from "../../../engine/looks";
import type { Sleeve } from "../../../props/sleeve";
import { LOOKS } from "./dressed";
import { takeOffVoltkitsHat } from "./voltkit-coat";

const YELLOW = rubber("#ffd23f", "#c07a14");
const SLEEVES: Partial<Record<CharacterId, Sleeve>> = {
  voltkit: { cloth: YELLOW, turned: rubber("#2f6fb8", "#173a72") },
  pyranda: { cloth: rubber("#e8443a", "#961c26"), turned: YELLOW },
  mossloth: { cloth: rubber("#8fc7e8", "#4a7ea8") },
};

let hatless = false;
export function filmLooks(): Looks {
  // (Once: a second time there is no hat left to take off.)
  if (!hatless) takeOffVoltkitsHat();
  hatless = true;
  return Object.fromEntries(
    Object.entries(LOOKS).flatMap(([who, skin]) =>
      skin
        ? [[who, { skin, stage: 1, sleeve: SLEEVES[who as CharacterId] }]]
        : [],
    ),
  );
}
