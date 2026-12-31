// The storm clouds' painted fog (scripts/storm-fog/bake.py): loaded behind
// the loading screen, and held as fine as the graphics level draws it.
import type Phaser from "phaser";
import type { BattleQuality } from "../../battle-quality";
import { SHEET_SHARE, shrunk, spotOf } from "../../boss-skills/kit/sheet-size";
import type { Cell } from "../../boss-skills/kit/sheets";
import { addCanvasTexture } from "../../canvas-texture";
import frontCells from "./front.json";
import front from "./front.webp";
import heapCells from "./heap.json";
import heap from "./heap.webp";

export type CloudName = "heap" | "front";
/** Its density is in texels to the cloud's half width. */
const SHEETS: Record<CloudName, { url: string; cells: Record<string, Cell> }> =
  {
    heap: { url: heap, cells: heapCells as unknown as Record<string, Cell> },
    front: { url: front, cells: frontCells as unknown as Record<string, Cell> },
  };
const NAMES = Object.keys(SHEETS) as CloudName[];
const paintedKey = (name: CloudName) => `storm-fog-painted-${name}`,
  keyOf = (name: CloudName) => `storm-fog-${name}`;

/** In a scene's preload. */
export function queueStormFog(scene: Phaser.Scene) {
  for (const name of NAMES)
    if (!scene.textures.exists(paintedKey(name)))
      scene.load.image(paintedKey(name), SHEETS[name].url);
}

/** How large each is held. */
const heldAt = new Map<CloudName, number>();
/** Behind the loading screen, once its picture is in. */
export function prepareStormFog(scene: Phaser.Scene, level: BattleQuality) {
  const { textures } = scene,
    share = SHEET_SHARE[level];
  for (const name of NAMES) {
    const key = keyOf(name),
      painted = paintedKey(name),
      { cells } = SHEETS[name];
    if (textures.exists(key) || !textures.exists(painted)) continue;
    const image = textures.get(painted).getSourceImage() as HTMLImageElement;
    addCanvasTexture(textures, key, shrunk(image, cells, share));
    heldAt.set(name, share);
    for (const [part, cell] of Object.entries(cells))
      textures.get(key).add(part, 0, ...spotOf(cell, share));
  }
}

/** One picture of a cloud: its texture, its middle foot, and its scale at 1 px to the half width. */
export function fogPicture(name: CloudName, part: string) {
  const cell = SHEETS[name].cells[part];
  if (!cell) throw Error(`no picture "${part}" of the storm cloud "${name}"`);
  const [, , w, h, ax, ay, density] = cell,
    [, , held, tall] = spotOf(cell, heldAt.get(name) ?? 1);
  return {
    texture: keyOf(name),
    frame: part,
    originX: ax / w,
    originY: ay / h,
    across: w / held / density,
    down: h / tall / density,
  };
}
