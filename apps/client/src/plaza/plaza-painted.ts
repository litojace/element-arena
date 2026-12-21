/*
 * The Plaza's painted pictures (docs/plaza-paint.md): its ground and its
 * sprites (trees, bushes, boulders and props) painted once when the game is
 * built, by scripts/plaza-paint, in the dens' look. The game never paints
 * them: it loads the pictures, hands the sprites to GFX (gfx.ts usePainted,
 * so each is made from its picture instead of drawn), and puts the ground
 * together from its picture and its words (plaza-ground-words.ts).
 *
 * They load with the Plaza's code (hub-worlds.ts waits for them, as the
 * Plaza waits for its world), so a Plaza that opens is painted whole. A
 * picture that can't load leaves its sprite drawn as before, and the
 * ground plain grass under its words, until the page loads again.
 */
import { GFX, type Sprite } from "../hub-art/gfx";
import { canvas2d } from "../app/canvas2d";
import { GH, GM, GW } from "./plaza-scene-layout";
import { paintGroundWords } from "./plaza-ground-words";
import type { MapWidth } from "./plaza-map";
import manifest from "./painted/manifest.json";

/** A painted sprite: its picture and the box and anchor it is drawn in. */
type PaintedSprite = {
  file: string;
  w: number;
  h: number;
  ax: number;
  ay: number;
  meta?: Record<string, unknown>;
};
const PAINTED_GROUND: { file: string } = manifest.ground;
const PAINTED_MAPS: Record<string, string> = manifest.maps;
const PAINTED_CAST: string = manifest.cast;
const PAINTED_SPRITES: Record<string, PaintedSprite> = manifest.sprites;

/** Each picture's address, by its file name (Vite fills them in). */
const FILES = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const urlOf = (file: string) => FILES[`./painted/${file}`];

/** The ground's picture, and its still things' cast shade, once loaded. */
let ground: HTMLImageElement | null = null;
let cast: HTMLImageElement | null = null;
/** The map's pictures by width, once loaded. */
const maps = new Map<number, HTMLImageElement>();
let ready: Promise<void> | undefined;

/** A picture, loaded and decoded; null if it can't be. */
async function picture(file: string): Promise<HTMLImageElement | null> {
  const url = urlOf(file);
  if (!url) return null;
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  try {
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

/**
 * A sprite made from its picture: the same box and anchor it was drawn in,
 * on a canvas as a drawn one is (other screens read GFX sprites as
 * canvases: the story comic's rocks).
 */
function fromPicture(img: HTMLImageElement, s: PaintedSprite): Sprite {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  canvas2d(c, "a painted Plaza sprite").drawImage(img, 0, 0);
  return { c, w: s.w, h: s.h, ax: s.ax, ay: s.ay, ...(s.meta ?? {}) };
}

/**
 * Load every painted picture (once; later calls share the first). Resolves
 * when all have settled, loaded or not.
 */
export function plazaPaintReady(): Promise<void> {
  return (ready ??= (async () => {
    const makers = new Map<string, () => Sprite>();
    await Promise.all([
      picture(PAINTED_GROUND.file).then((img) => (ground = img)),
      picture(PAINTED_CAST).then((img) => (cast = img)),
      ...Object.entries(PAINTED_MAPS).map(([width, file]) =>
        picture(file).then((img) => img && maps.set(Number(width), img)),
      ),
      ...Object.entries(PAINTED_SPRITES).map(async ([key, s]) => {
        const img = await picture(s.file);
        if (img) makers.set(key, () => fromPicture(img, s));
      }),
    ]);
    GFX.usePainted(makers);
  })());
}

/**
 * Put the ground together in `bg` (GW × GH): its painted picture, or plain
 * grass if it didn't load; the still things' cast shade over it, `castK`
 * strong (plaza-cast-shade.ts: full by day, none at night); then its words
 * in the player's language.
 */
export function paintGround(bg: HTMLCanvasElement, castK = 1) {
  const g = canvas2d(bg, "the Plaza's ground");
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (ground) g.drawImage(ground, 0, 0, GW, GH);
  else {
    g.fillStyle = "#6f9e4c";
    g.fillRect(0, 0, GW, GH);
  }
  if (ground && cast && castK > 0) {
    g.save();
    // Only on the ground: the river's hole stays open.
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = castK;
    g.drawImage(cast, 0, 0, GW, GH);
    g.restore();
  }
  g.setTransform(1, 0, 0, 1, GM, GM);
  paintGroundWords(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

/**
 * The map's painted picture `width` px across (plaza-map.ts MAP_WIDTHS),
 * or null if it didn't load (then the scene paints it from the ground).
 */
export function paintedMap(width: MapWidth): HTMLImageElement | null {
  return maps.get(width) ?? null;
}
