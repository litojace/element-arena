/** What the four wear on the film's own rigs (engine/looks.ts), and what their
 *  coats are sewn of, as the game has them (skins/tailored/rainy-day). */
import type { CharacterId } from "@arena/shared";
import { rubber } from "../../../../../apps/client/src/skins/tailored/rainy-day/props/rubber";
import type { Looks } from "../../../engine/looks";
import { wearsCoat } from "../../../engine/on-its-torso";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { Sleeve } from "../../../props/sleeve";
import type { CoatCloth } from "../props/coat-cloth";
import { LOOKS } from "./dressed";
import { takeOffVoltkitsHat } from "./voltkit-coat";
import { takeOffCoat } from "./without-coat";

const YELLOW = rubber("#ffd23f", "#c07a14"),
  BLUE = rubber("#2f6fb8", "#173a72"),
  RED = rubber("#e8443a", "#961c26"),
  SKY = rubber("#8fc7e8", "#4a7ea8");
const SLEEVES: Partial<Record<CharacterId, Sleeve>> = {
  voltkit: { cloth: YELLOW, turned: BLUE },
  pyranda: { cloth: RED, turned: YELLOW },
  mossloth: { cloth: SKY },
};

const HORN = rubber("#fff1cf", "#a9793c"),
  CREAM = rubber("#fff6ea", "#b89a80");
/** The coats the film draws itself (props/soft-coat.ts). */
export const SOFT_COATS: Partial<Record<CharacterId, CoatCloth>> = {
  pyranda: {
    ...{ cloth: RED, ink: "#4a1410", long: 1 },
    neck: { cut: "hood", cloth: YELLOW },
    closed: {
      ...{ by: "toggle", cloth: YELLOW, inFrom: 0.11 },
      at: { side: [0.9], front: [0.48, 0.9] },
    },
  },
  voltkit: {
    ...{ cloth: YELLOW, ink: "#4a2c10", long: 0.92, hem: BLUE },
    neck: { cut: "collar", cloth: BLUE },
    closed: {
      ...{ by: "horn", cloth: HORN, cord: BLUE.base, inFrom: 0.19 },
      at: { side: [0.6, 0.82], front: [0.6, 0.82], seated: [0.3, 0.82] },
    },
    belt: HORN,
  },
  mossloth: {
    ...{ cloth: SKY, ink: "#24405a", long: 1.05 },
    neck: { cut: "collar", cloth: CREAM },
    closed: {
      ...{ by: "button", cloth: CREAM, inFrom: 0.12 },
      at: {
        ...{ side: [0.56, 0.73, 0.9], front: [0.52, 0.7, 0.88] },
        seated: [0.3, 0.76, 1.3],
      },
    },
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
      takeOffCoat(LOOKS[who as keyof typeof SLEEVES & keyof typeof LOOKS]!);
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
