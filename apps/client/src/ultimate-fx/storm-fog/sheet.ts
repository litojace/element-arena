// The storm cloud's painted fog (scripts/storm-fog/bake.py): loaded behind
// the loading screen, and held as fine as the graphics level draws it.
import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import type { BattleQuality } from "../../battle-quality";
import { performers } from "../../battle/scene-draw";
import { SHEET_SHARE, shrunk, spotOf } from "../../boss-skills/kit/sheet-size";
import type { Cell } from "../../boss-skills/kit/sheets";
import { addCanvasTexture } from "../../canvas-texture";
import type { Fx } from "../../fx-engine";
import cloudCells from "./cloud.json";
import cloud from "./cloud.webp";

/** Each picture on it. Its density is in texels to the cloud's half width. */
const CELLS = cloudCells as unknown as Record<string, Cell>;
const PAINTED = "storm-fog-painted",
  HELD = "storm-fog";
/** The most of its pictures on one frame: two storms of six. */
const PICTURES = 12;

/** In a scene's preload: for whoever joins later too. */
export function queueStormFog(scene: Phaser.Scene) {
  if (!scene.textures.exists(PAINTED)) scene.load.image(PAINTED, cloud);
}

/** How large it is held, of what was painted. */
let share = 1;
/** Behind the loading screen, and when somebody new comes in. */
export function prepareStormFog(fx: Fx, state: Snapshot, level: BattleQuality) {
  const { textures } = fx.scene;
  if (!performers(state).some(({ champion }) => champion === "voltkit")) return;
  if (textures.exists(HELD) || !textures.exists(PAINTED)) return;
  share = SHEET_SHARE[level];
  const painted = textures.get(PAINTED).getSourceImage() as HTMLImageElement;
  addCanvasTexture(textures, HELD, shrunk(painted, CELLS, share));
  for (const [name, cell] of Object.entries(CELLS))
    textures.get(HELD).add(name, 0, ...spotOf(cell, share));
  fx.preparePictures(PICTURES);
}

/** One picture of the cloud: its middle foot, and its scale for a half width of 1 px. */
export function fogPicture(name: string) {
  const cell = CELLS[name];
  if (!cell) throw Error(`no picture "${name}" of the storm cloud`);
  const [, , w, h, ax, ay, density] = cell,
    [, , wide, high] = spotOf(cell, share);
  return {
    texture: HELD,
    frame: name,
    originX: ax / w,
    originY: ay / h,
    across: w / wide / density,
    down: h / high / density,
  };
}
