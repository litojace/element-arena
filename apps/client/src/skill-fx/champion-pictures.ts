import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { arenaViewport, PHONE_PVP_ZOOM } from "../arena-viewport";
import type { PictureSheet } from "../graphics-list/picture-sheet";
import { gardenPictures } from "../ultimate-fx/garden-pictures";
import { stormPictures } from "../ultimate-fx/storm-pictures";
import { ultimateFeel } from "../ultimate-moment";

/** Whose moves put pictures (graphics-list/picture-sheet.ts), and which. */
const PICTURES: Partial<
  Record<CharacterId, Pick<PictureSheet<string>, "addTo">>
> = {
  glacelle: stormPictures,
  mossloth: gardenPictures,
};

interface Size {
  width: number;
  height: number;
}
/** The camera's push on your own ultimate (ultimate-moment.ts). */
const PUNCH = ultimateFeel("self").zoom;
/** The most pixels of the canvas a world unit takes in a match, in quarters: a
 * phone's camera on its own fighter, at an ultimate's push, on a battle that
 * fills the screen on its side. */
const screenDensity = ({ width, height }: Size, scale: number) => {
  const { zoomX } = arenaViewport(
    Math.max(width, height),
    Math.min(width, height),
    true,
  );
  return Math.ceil(zoomX * PHONE_PVP_ZOOM * PUNCH * scale * 4) / 4;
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
  /** The window's size, and the battle's canvas pixels to one of its own. */
  screen: Size,
  scale: number,
) {
  const density = screenDensity(screen, scale);
  for (const champion of champions)
    PICTURES[champion]?.addTo(textures, density);
}
