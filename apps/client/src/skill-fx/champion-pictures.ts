import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import type { PictureSheet } from "../graphics-list/picture-sheet";
import { gardenPictures } from "../ultimate-fx/garden-pictures";

/** Whose moves put pictures (graphics-list/picture-sheet.ts), and which. */
const PICTURES: Partial<
  Record<CharacterId, Pick<PictureSheet<string>, "addTo">>
> = {
  mossloth: gardenPictures,
};

/**
 * The pictures these champions' moves put, in a battle's textures: added as
 * a champion comes into it, with its rig's art. Behind the loading screen for
 * a match's own fighters, and before anyone's first cast for who watches or
 * comes back in the middle of a fight, where nothing is rehearsed.
 */
export function addPictures(
  textures: Phaser.Textures.TextureManager,
  champions: Iterable<CharacterId>,
) {
  for (const champion of champions) PICTURES[champion]?.addTo(textures);
}
