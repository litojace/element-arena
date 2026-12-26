import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { SkinLook } from "../creature-design";
import {
  fighterCardPicture,
  fighterDrawing,
  fighterPortrait,
} from "../fighter-art";

/** The skin each fighter wears; one that wears none is left out. */
export type WornSkins = Partial<Record<CharacterId, SkinLook | null>>;

const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Every fighter as the Fighters screen's cards and the Wardrobe's row show
 * it, drawn behind the loading screen (warmLobby in accounts.ts). Drawn on
 * the tap that opened either screen, the eighteen were the largest part of
 * its wait: 0.24 s of 0.65 s on a 4× slowed CPU (24 Dec 2026).
 *
 * One fighter a task, so the loading screen keeps moving, and only while
 * `wanted`: another player's sign-in or a battle ends it, and a screen then
 * draws what is missing itself.
 */
export async function warmFighterPictures(
  looks: WornSkins,
  wanted: () => boolean,
) {
  for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
    await nextTask();
    if (!wanted()) return;
    const look = looks[id];
    const draw = fighterDrawing(id, look);
    fighterCardPicture(id, look, draw);
    fighterPortrait(id, look, draw);
  }
}
