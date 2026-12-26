// The one painted sheet every skill's fire burns from, laid out by
// scripts/fire/paint/build.ts. It is painted as heat, in grays; behind the
// loading screen it takes the colors of each fire the match can have.
import type Phaser from "phaser";
import type { BattleQuality } from "../battle-quality";
import type { Cell } from "../boss-skills/kit/sheets";
import {
  SHEET_SHARE,
  shrunk,
  spotOf,
} from "../boss-skills/kit/sheet-size";
import { addCanvasTexture } from "../canvas-texture";
import { FIRE, type FireTones } from "../ultimate-fx/flames";
import curledCells from "./sheet/curled.json";
import curled from "./sheet/curled.webp";
import livingCells from "./sheet/living.json";
import living from "./sheet/living.webp";

const LOOKS = {
  living: { url: living, cells: livingCells as unknown as Record<string, Cell> },
  curled: { url: curled, cells: curledCells as unknown as Record<string, Cell> },
};
export const fireLook = (): keyof typeof LOOKS =>
  localStorage.getItem("ea-fire-look") === "curled" ? "curled" : "living";
const PAINTED = "fire-painted";
/** Its colors, from its line (cold) to its heart (hot). */
const rampOf = ({ ink, deep, body, gold, pale }: FireTones) =>
  [ink, deep, body, gold, pale].map((c) => [c >> 16, (c >> 8) & 255, c & 255]);
const keyOf = (tones: FireTones) =>
  `fire-${tones.deep.toString(16)}-${tones.body.toString(16)}-${tones.pale.toString(16)}`;

/** In a scene's preload. */
export function queueFireSheet(scene: Phaser.Scene) {
  if (!scene.textures.exists(PAINTED))
    scene.load.image(PAINTED, LOOKS[fireLook()].url);
}

/** How large the sheet is held, by its texture's name. */
const heldAt = new Map<string, number>();
/** In a scene's create: the sheet in each of these colors, once. */
export function prepareFire(
  scene: Phaser.Scene,
  palettes: readonly FireTones[],
  level: BattleQuality,
) {
  const { textures } = scene;
  if (!textures.exists(PAINTED)) return;
  const { cells } = LOOKS[fireLook()],
    share = SHEET_SHARE[level],
    wanted = [FIRE, ...palettes].filter((p) => !textures.exists(keyOf(p)));
  if (!wanted.length) return;
  const canvas = shrunk(
      textures.get(PAINTED).getSourceImage() as HTMLImageElement,
      cells,
      share,
    ),
    { width, height } = canvas,
    heat = canvas.getContext("2d")!.getImageData(0, 0, width, height);
  for (const tones of wanted) {
    const key = keyOf(tones);
    if (textures.exists(key)) continue;
    addCanvasTexture(textures, key, colored(heat, tones));
    heldAt.set(key, share);
    for (const [name, cell] of Object.entries(cells))
      textures.get(key).add(name, 0, ...spotOf(cell, share));
  }
}
function colored(heat: ImageData, tones: FireTones) {
  const { width, height, data } = heat,
    canvas = document.createElement("canvas"),
    ramp = rampOf(tones),
    /** Each gray's color, worked out once. */
    table = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) {
    const at = (v / 255) * 4,
      i = Math.min(3, Math.floor(at));
    for (let c = 0; c < 3; c++)
      table[v * 3 + c] = ramp[i][c] + (ramp[i + 1][c] - ramp[i][c]) * (at - i);
  }
  const out = new ImageData(width, height);
  for (let i = 0; i < data.length; i += 4) {
    const v = data[i] * 3;
    out.data[i] = table[v];
    out.data[i + 1] = table[v + 1];
    out.data[i + 2] = table[v + 2];
    out.data[i + 3] = data[i + 3];
  }
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.putImageData(out, 0, 0);
  return canvas;
}

/** A picture of fire in these colors: its texture and where it was painted. */
export function firePicture(
  scene: Phaser.Scene,
  tones: FireTones,
  name: string,
) {
  const own = keyOf(tones),
    texture = scene.textures.exists(own) ? own : keyOf(FIRE),
    cell = LOOKS[fireLook()].cells[name],
    share = heldAt.get(texture) ?? 1,
    [, , w, h] = spotOf(cell, share);
  return { texture, cell, across: w / cell[2], down: h / cell[3] };
}
