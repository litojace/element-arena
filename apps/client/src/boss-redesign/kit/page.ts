// A design's page of pieces in a scene: the picture it ships as, once the
// scene's loader has it (behind the loading screen), or painted on the spot
// when it ships none or its file didn't load.
import type Phaser from "phaser";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import {
  keepPrepainted,
  peekPrepainted,
  takePrepainted,
} from "../../boss-prepaint";
import { addCanvasTexture } from "../../canvas-texture";
import { paintAtlas, type Frame, type PieceSpec } from "./atlas";
import type { Splits } from "./split";
import { drawWhole, layWhole } from "./whole-pieces";

/** Where each piece lies on a page. */
export interface PageMap {
  frames: Record<string, Frame>;
  splits: Splits;
}
/** A page shipped as a picture (scripts/boss-redesign/pictures.ts makes it). */
export interface PagePicture extends PageMap {
  url: string;
}
/** One page of a design: whose it is, and its texture's name. */
export interface DesignPage {
  boss: RaidBossId;
  key: string;
  pieces(): PieceSpec[];
  picture?: PagePicture;
}

/** Its name while it is kept ahead: after its boss (boss-prepaint.ts). */
const kept = ({ boss, key }: DesignPage) => `${boss}:${key}`;

/**
 * Have the page at hand while the raid room waits: painted, or its file
 * fetched. Ends once it can be drawn at once (a comic waits for that).
 */
export async function keepPage(page: DesignPage) {
  const { pieces, picture } = page;
  keepPrepainted(kept(page), () => {
    if (!picture) return paintAtlas(pieces());
    const image = new Image();
    image.src = picture.url;
    return image;
  });
  // (One that can't be decoded is painted instead: see pageTexture.)
  await keptPicture(page)
    ?.decode()
    .catch(() => undefined);
}
/** The page's file, if it is kept ahead. */
function keptPicture(page: DesignPage) {
  if (!page.picture) return undefined;
  const held = peekPrepainted(kept(page));
  return held instanceof HTMLImageElement ? held : undefined;
}
/** Ask the scene's loader for the page's picture, if it ships as one. */
export function queuePage(scene: Phaser.Scene, page: DesignPage) {
  if (!page.picture || scene.textures.exists(page.key)) return;
  // The loader has its own copy from here: let the kept one go.
  takePrepainted(kept(page), () => undefined);
  scene.load.image(page.key, page.picture.url);
}
/** What is on each page's texture, once its frames are in. */
const ready = new WeakMap<Phaser.Textures.Texture, PageMap>();
/** The page as a texture of this scene, each piece a frame of it. */
export function pageTexture(scene: Phaser.Scene, page: DesignPage): PageMap {
  const { key, pieces, picture } = page;
  const paint = () => paintAtlas(pieces());
  if (scene.textures.exists(key)) {
    const texture = scene.textures.get(key),
      known = ready.get(texture);
    if (known) return known;
    if (picture) return addFrames(texture, picture);
    scene.textures.remove(key);
  }
  const fetched = keptPicture(page);
  if (picture && fetched?.naturalWidth) {
    takePrepainted(kept(page), () => undefined);
    const texture = scene.textures.addImage(key, fetched);
    if (texture) return addFrames(texture, picture);
  }
  if (picture) console.warn(`boss page "${key}": ${picture.url} not loaded`);
  const painted = picture ? paint() : takePrepainted(kept(page), paint);
  // A plain image source (canvas-texture.ts): no pixel read-back.
  const texture = addCanvasTexture(scene.textures, key, painted.canvas);
  if (!texture) throw Error(`boss page "${key}": its texture was refused`);
  return addFrames(texture, painted);
}
function addFrames(texture: Phaser.Textures.Texture, page: PageMap): PageMap {
  const map = isOnCanvas(texture) ? withWholePieces(texture, page) : page;
  for (const [name, f] of Object.entries(map.frames))
    if (!texture.has(name)) texture.add(name, 0, f.x, f.y, f.w, f.h);
  ready.set(texture, map);
  return map;
}
/** Phaser.CANVAS (its module is only a type here). */
const CANVAS_RENDERER = 1;
const isOnCanvas = (texture: Phaser.Textures.Texture) =>
  texture.manager.game.renderer.type === CANVAS_RENDERER;

/** The page with every piece in one frame, on a second picture of its texture
 *  where it lay in several cells (whole-pieces.ts says why). */
function withWholePieces(
  texture: Phaser.Textures.Texture,
  { frames, splits }: PageMap,
): PageMap {
  const whole = layWhole(frames, splits);
  const [first] = texture.source;
  const Source = first.constructor as typeof Phaser.Textures.TextureSource;
  texture.source.push(
    new Source(texture, drawWhole(first.image as CanvasImageSource, whole)),
  );
  for (const [name, f] of Object.entries(whole.frames))
    texture.add(name, 1, f.x, f.y, f.w, f.h);
  const cells = new Set(Object.values(splits).flat());
  const single = Object.entries(frames).filter(([name]) => !cells.has(name));
  return {
    frames: { ...Object.fromEntries(single), ...whole.frames },
    splits: {},
  };
}
