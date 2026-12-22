import { setPageElementColour } from "../ui-theme";
import type {
  CharacterId,
  Fighter,
} from "../../../../packages/shared/src/index";
import { CHARACTERS } from "../../../../packages/shared/src/index";
import { accountsUI, myId, selected } from "./app-state";

/*
 * Who a player looks like on this screen (docs/code-health-plan.md, step
 * D1): their skins, and the wardrobe and avatar you just chose, which the
 * server's snapshot catches up with later. Moved out of main.ts as it was.
 */

/** A player's equipped champion skins (yours update as soon as you equip). */
export function looksOf(p: Pick<Fighter, "id" | "championLooks"> | undefined) {
  return p?.id === myId && accountsUI?.economy
    ? accountsUI.economy.looks
    : p?.championLooks;
}
/** The champion skin a player wears on a champion, if any. */
export function skinOf(
  p: Pick<Fighter, "id" | "championLooks"> | undefined,
  character: CharacterId,
) {
  return looksOf(p)?.[character] ?? null;
}
/** The local saved Wardrobe updates immediately; peers use verified snapshots. */
export function identityOf(p: Fighter, character = p.character): Fighter {
  return p.id === myId && accountsUI?.account
    ? {
        ...p,
        character,
        // Your avatar as you just chose it (peers get it from the server).
        avatar: accountsUI.avatar ?? p.avatar,
        raidLook: accountsUI.raidLook ?? p.raidLook,
        championLooks: looksOf(p),
        raidClears:
          accountsUI.raidLook !== undefined
            ? accountsUI.raidClears
            : p.raidClears,
      }
    : { ...p, character };
}
/** Your fighter's colour on the page (a room, the battle: ui-theme.ts). */
export function syncMenuCosmetic() {
  setPageElementColour(
    `#${CHARACTERS[selected].color.toString(16).padStart(6, "0")}`,
  );
}
