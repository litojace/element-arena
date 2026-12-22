/**
 * The light a story court keeps from the notes sung on it: each wakes one
 * part of the hall in its colour, the eighth all of it. One picture a part,
 * all on one sheet and added over the ground, so together they are one
 * draw; none moves, each only fades.
 */
import type Phaser from "phaser";
import { dropSheet, prepareSheet } from "./court-sheet";
import { STORY_COURTS, type StoryCourtId } from "./story-courts";

/** How strong a part's light is at its full (0–1), and the whole hall's. */
const STRENGTH = { part: 0.75, hall: 0.8 };
/** Over the ground, under the stones' shadows and everyone's feet. */
const DEPTH = -9.8;
const sheetKey = (court: StoryCourtId) => `story-lights-${court}`;

/** The lights of the court each scene shows. */
const shown = new WeakMap<Phaser.Scene, Phaser.GameObjects.Image[]>();

/** Lay them over the court, all dark. */
export function placeLights(scene: Phaser.Scene, court: StoryCourtId) {
  const { sheet, size, places } = STORY_COURTS[court].lights;
  prepareSheet(scene, sheetKey(court), {
    picture: sheet,
    size,
    density: 1,
    frames: Object.fromEntries(places.map(({ on }, i) => [`light${i}`, on])),
  });
  const lights = places.map(({ at, on }, i) =>
    scene.add
      .image(at.x, at.y, sheetKey(court), `light${i}`)
      .setOrigin(0)
      .setScale(at.w / on.w, at.h / on.h)
      .setDepth(DEPTH)
      .setBlendMode("ADD")
      .setName(`story-light${i}`)
      .setVisible(false),
  );
  shown.set(scene, lights);
  return lights;
}

/** Light note `index`'s part in `colour`, `level` 0 (dark) to 1; no lights here, nothing. */
export function lightCourt(
  scene: Phaser.Scene,
  index: number,
  colour: number,
  level: number,
) {
  const lights = shown.get(scene);
  const light = lights?.[index];
  if (!lights || !light) return;
  const full = index === lights.length - 1 ? STRENGTH.hall : STRENGTH.part;
  light
    .setVisible(level > 0)
    .setTint(colour)
    .setAlpha(full * level);
}

/** The court is gone: so are its lights and their sheet. */
export function dropLights(scene: Phaser.Scene, court: StoryCourtId) {
  shown.delete(scene);
  dropSheet(scene, sheetKey(court));
}
