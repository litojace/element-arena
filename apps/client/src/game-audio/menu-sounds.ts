import type { SoundPart, SoundSheet } from "../skill-audio/kit";
import { MENUS_SHEET } from "../sounds/game/menus";

/** What the screens outside a fight play. */
export type MenuSoundId = "tap" | "buy" | "match-found";

export const MENU_SOUNDS: {
  sheet: SoundSheet;
  parts: Record<MenuSoundId, SoundPart>;
} = {
  sheet: MENUS_SHEET,
  parts: {
    // The most repeated sound in the game: hardly there.
    tap: { clips: ["tap-1", "tap-2", "tap-3"], db: -27.5 },
    buy: { clips: ["buy"], db: -18.5 },
    "match-found": { clips: ["match-found"], db: -15 },
  },
};
