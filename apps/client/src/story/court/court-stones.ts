/**
 * What stands on a story court, as pictures in the battle's scene: each
 * stone sorted with the fighters by its front edge and its shadow on the
 * floor, as the Spire's blocks are (spire-court-rig.ts). Shown only where
 * the stage's layout has cover on the same feet.
 */
import type Phaser from "phaser";
import type { Rect } from "@arena/shared";
import type { CourtStone } from "../comic/scenery/roots-court-frame";
import { addCanvasTexture } from "../../canvas-texture";
import { drawCourtPicture } from "./court-pictures";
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

/** Its sheet as a texture, a frame a picture: behind the loading screen. */
function prepareSheet(scene: Phaser.Scene, court: StoryCourtId) {
  const key = sheetKey(court);
  if (scene.textures.exists(key)) return;
  const { sheet, places } = STORY_COURTS[court].stones;
  const size = {
    w: Math.max(...places.map(({ on }) => on.shadow.x + on.shadow.w)),
    h: Math.max(...places.map(({ on }) => on.shadow.y + on.shadow.h)),
  };
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(size.w * SHARP);
  canvas.height = Math.ceil(size.h * SHARP);
  const c = canvas.getContext("2d");
  if (c) {
    c.scale(SHARP, SHARP);
    drawCourtPicture(c, sheet, { x: 0, y: 0, ...size });
  }
  const texture = addCanvasTexture(scene.textures, key, canvas);
  places.forEach(({ on }, i) => {
    for (const [name, { x, y, w, h }] of Object.entries(on))
      texture?.add(
        `${name}${i}`,
        0,
        x * SHARP,
        y * SHARP,
        w * SHARP,
        h * SHARP,
      );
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
  prepareSheet(scene, court);
  const { places } = STORY_COURTS[court].stones;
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
export function dropStones(scene: Phaser.Scene, court: StoryCourtId) {
  const key = sheetKey(court);
  if (!scene.textures.exists(key)) return;
  const source = scene.textures.get(key).getSourceImage();
  scene.textures.remove(key);
  if (source instanceof HTMLCanvasElement) source.width = source.height = 0;
}
