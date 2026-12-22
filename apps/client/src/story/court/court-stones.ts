/**
 * What stands on a story court, as pictures in the battle's scene: each
 * stone sorted with the fighters by its front edge and its shadow on the
 * floor, as the Spire's blocks are (spire-court-rig.ts). Shown only where
 * the stage's layout has cover on the same feet.
 */
import type Phaser from "phaser";
import type { Rect } from "@arena/shared";
import type { CourtStone } from "../comic/scenery/roots-court-frame";
import { dropSheet, prepareSheet } from "./court-sheet";
import { STORY_COURTS, type StoryCourtId } from "./story-courts";

/** Texture pixels per world px: sharp in the closest camera. */
const SHARP = 1.5;
const sheetKey = (court: StoryCourtId) => `story-stones-${court}`;

/** The stones standing on these feet; a foot with none is a mistake. */
function placesOn(court: StoryCourtId, feet: readonly Rect[]): CourtStone[] {
  return feet.map((foot) => {
    const { places } = STORY_COURTS[court].stones;
    const at = places.find((p) => p.foot.x === foot.x && p.foot.y === foot.y);
    if (!at)
      throw new Error(
        `story court "${court}": no stone painted for the cover at ${foot.x},${foot.y}`,
      );
    return at;
  });
}

/** Stand them on the court. */
export function placeStones(
  scene: Phaser.Scene,
  court: StoryCourtId,
  feet: readonly Rect[],
  depth: (groundY: number) => number,
) {
  if (!feet.length) return [];
  const { sheet, size, places } = STORY_COURTS[court].stones;
  prepareSheet(scene, sheetKey(court), {
    picture: sheet,
    size,
    density: SHARP,
    frames: Object.fromEntries(
      places.flatMap(({ on }, i) => [
        [`stone${i}`, on.stone],
        [`shadow${i}`, on.shadow],
      ]),
    ),
  });
  return placesOn(court, feet).map((place) => {
    const i = places.indexOf(place),
      front = place.foot.y + place.foot.h;
    const show = (name: "stone" | "shadow", at: number) =>
      scene.add
        .image(place[name].x, place[name].y, sheetKey(court), `${name}${i}`)
        .setOrigin(0)
        .setScale(1 / SHARP)
        .setDepth(at)
        .setName(`story-${name}${i}`);
    return {
      stone: show("stone", depth(front)),
      shadow: show("shadow", -9.5),
      front,
    };
  });
}

/** The court is gone: so is its sheet. */
export const dropStones = (scene: Phaser.Scene, court: StoryCourtId) =>
  dropSheet(scene, sheetKey(court));
