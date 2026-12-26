// The painted fire every skill burns with: a sheet for each way of burning
// (shapes.ts), laid out by scripts/fire/paint/build.ts. They are painted as
// heat, in grays; behind the loading screen each takes the colors of the fires
// the match can have.
import type Phaser from "phaser";
import type { BattleQuality } from "../battle-quality";
import { SHEET_SHARE, shrunk, spotOf } from "../boss-skills/kit/sheet-size";
import type { Cell } from "../boss-skills/kit/sheets";
import { addCanvasTexture } from "../canvas-texture";
import type { Burns } from "./shapes";
import candleCells from "./sheet/candle.json";
import candle from "./sheet/candle.webp";
import coalsCells from "./sheet/coals.json";
import coals from "./sheet/coals.webp";
import ghostCells from "./sheet/ghost.json";
import ghost from "./sheet/ghost.webp";
import moltenCells from "./sheet/molten.json";
import molten from "./sheet/molten.webp";
import type { FireTones } from "./tones";

const sheet = (url: string, cells: unknown) => ({
  url,
  cells: cells as Record<string, Cell>,
});
const SHEETS: Record<Burns, ReturnType<typeof sheet>> = {
  molten: sheet(molten, moltenCells),
  coals: sheet(coals, coalsCells),
  ghost: sheet(ghost, ghostCells),
  candle: sheet(candle, candleCells),
};
const paintedKey = (burns: Burns) => `fire-painted-${burns}`;
/** Its colors, from its line (cold) to its heart (hot). */
const rampOf = ({ ink, deep, body, gold, pale }: FireTones) =>
  [ink, deep, body, gold, pale].map((c) => [c >> 16, (c >> 8) & 255, c & 255]);
/** The texture of a fire, looked up for every flame of a frame. */
const keys = new WeakMap<FireTones, string>();
function keyOf(tones: FireTones) {
  let key = keys.get(tones);
  if (!key) {
    const { burns, ink, deep, body, gold, pale } = tones,
      colors = [ink, deep, body, gold, pale].map((c) => c.toString(16));
    keys.set(tones, (key = ["fire", burns, ...colors].join("-")));
  }
  return key;
}

/** In a scene's preload: all four, for whoever joins later too. */
export function queueFireSheets(scene: Phaser.Scene) {
  for (const [burns, { url }] of Object.entries(SHEETS)) {
    const key = paintedKey(burns as Burns);
    if (!scene.textures.exists(key)) scene.load.image(key, url);
  }
}

/** How large each is held, by its texture's name. */
const heldAt = new Map<string, number>();
/** Behind the loading screen: each of these fires in its colors, once. */
export function prepareFires(
  scene: Phaser.Scene,
  fires: readonly FireTones[],
  level: BattleQuality,
) {
  const { textures } = scene,
    share = SHEET_SHARE[level];
  for (const tones of fires) {
    const key = keyOf(tones),
      painted = paintedKey(tones.burns);
    if (textures.exists(key) || !textures.exists(painted)) continue;
    const { cells } = SHEETS[tones.burns],
      canvas = shrunk(
        textures.get(painted).getSourceImage() as HTMLImageElement,
        cells,
        share,
      );
    color(canvas, tones);
    addCanvasTexture(textures, key, canvas);
    heldAt.set(key, share);
    for (const [name, cell] of Object.entries(cells))
      textures.get(key).add(name, 0, ...spotOf(cell, share));
  }
}
/** Turns the heat painted on `canvas` into this fire's colors. */
function color(canvas: HTMLCanvasElement, tones: FireTones) {
  const c = canvas.getContext("2d")!,
    heat = c.getImageData(0, 0, canvas.width, canvas.height),
    { data } = heat,
    ramp = rampOf(tones),
    /** Each gray's color, worked out once. */
    table = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) {
    const at = (v / 255) * 4,
      i = Math.min(3, Math.floor(at));
    for (let k = 0; k < 3; k++)
      table[v * 3 + k] = ramp[i][k] + (ramp[i + 1][k] - ramp[i][k]) * (at - i);
  }
  for (let i = 0; i < data.length; i += 4) {
    const v = data[i] * 3;
    data[i] = table[v];
    data[i + 1] = table[v + 1];
    data[i + 2] = table[v + 2];
  }
  c.putImageData(heat, 0, 0);
}

/** A picture of this fire: its texture and where it was painted. */
export function firePicture(tones: FireTones, name: string) {
  const texture = keyOf(tones),
    cell = SHEETS[tones.burns].cells[name];
  if (!cell) throw Error(`no picture "${name}" of ${tones.burns} fire`);
  const [, , w, h] = spotOf(cell, heldAt.get(texture) ?? 1);
  return { texture, cell, across: w / cell[2], down: h / cell[3] };
}
