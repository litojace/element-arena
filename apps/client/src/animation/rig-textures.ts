import type Phaser from "phaser";
import { artOrigins, artWidths, type RigAsset } from "./assets";

/**
 * Sharper rig textures for a scene that draws one fighter large (the menu
 * previews, shop-preview.ts): the SVG parts are rasterized `scale` times
 * bigger. Rig images stay their size in art units and tell the texture its
 * resolution, which Phaser's canvas renderer divides a frame by when it
 * draws (rig.ts), so the fighter keeps its size and gains detail. Battles
 * keep 1. Canvas renderer only: the WebGL renderer ignores `resolution`.
 */
const textureScale = new WeakMap<Phaser.Scene, number>();
export function setRigTextureScale(scene: Phaser.Scene, scale: number) {
  textureScale.set(scene, Math.max(1, scale));
}
const SVG_BASE64 = "data:image/svg+xml;base64,";
/**
 * The rig part's SVG at `width`×`height` px, sized in its own text, as
 * Phaser's SVG loader sizes it when given a size (a viewBox from its width
 * and height if it has none, then `width="Wpx" height="Hpx"`). Phaser does
 * that by parsing the whole SVG and writing it out again: on a phone at 4×
 * CPU, 147 ms of parsing and 19 of writing for one skin's parts in the
 * Shop, each time a skin was tried on (Nov 2026). Only the opening tag is
 * touched here. Undefined if the part isn't a base64 SVG (Phaser sizes it).
 */
export function sizedRigText(url: string, width: number, height: number) {
  if (!url.startsWith(SVG_BASE64)) return undefined;
  const text = atob(url.slice(SVG_BASE64.length));
  const start = text.indexOf("<svg");
  const end = start < 0 ? -1 : text.indexOf(">", start);
  if (end < 0 || text[end - 1] === "/") return undefined;
  let open = text.slice(start, end);
  const attr = (name: string) =>
    parseFloat(open.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? "");
  const w = attr("width"),
    h = attr("height");
  if (!/\sviewBox="/.test(open) && w && h) open += ` viewBox="0  0 ${w} ${h}"`;
  open = open.replace(/\s(?:width|height)="[^"]*"/g, "");
  open += ` width="${width}px" height="${height}px"`;
  return text.slice(0, start) + open + text.slice(end);
}
/** That drawing, as an image's address. */
export function sizedRigSvg(url: string, width: number, height: number) {
  const text = sizedRigText(url, width, height);
  return text && SVG_BASE64 + btoa(text);
}
/** Queue the `assets` not loaded yet, at the scene's texture scale. */
export function loadRigTextures(scene: Phaser.Scene, assets: RigAsset[]) {
  const scale = textureScale.get(scene) ?? 1;
  for (const a of assets)
    if (!scene.textures.exists(a.key)) {
      const width = Math.round(a.width * scale),
        height = Math.round(a.height * scale);
      const sized = sizedRigSvg(a.url, width, height);
      if (sized) scene.load.svg(a.key, sized);
      else scene.load.svg(a.key, a.url, { width, height });
    }
}
/** From this many texture px an art unit, a raster is known to be finer than
 *  its art; under it, for its art's own size with a rounded pixel. */
export const FINER_FROM = 1.1;
/**
 * How much bigger than its art a rig texture was rasterized: 1 for a
 * battle's textures (their art's width give or take a rounded pixel) and
 * for anything that isn't a rig part.
 */
export function textureResolution(key: string, sourceWidth: number) {
  const art = artWidths.get(key);
  const r = art ? sourceWidth / art : 1;
  return r < FINER_FROM ? 1 : r;
}
/**
 * A rig image is its art's size (and so is its origin), whatever its raster,
 * and takes its texture's own pivot whenever the texture changes: each look
 * crops a part to the box its drawing reaches (rig-bounds.ts), where the
 * same joint is another fraction of the texture. Keeping the default crop's
 * fractions drew Tide Admiral's bicorne 26 rig px above its head and its
 * coat as far below the body (owner's iPhone report, Shop preview).
 */
export function sizeByResolution(image: Phaser.GameObjects.Image) {
  image.setSizeToFrame = function (frame?: Phaser.Textures.Frame | boolean) {
    const f = (
      frame && typeof frame === "object" ? frame : this.frame
    ) as Phaser.Textures.Frame;
    const r = textureResolution(f.texture.key, f.source.width);
    f.source.resolution = r;
    this.width = f.realWidth / r;
    this.height = f.realHeight / r;
    const origin = artOrigins.get(f.texture.key);
    // After the size: the display origin is measured in it.
    if (origin) this.setOrigin(origin[0], origin[1]);
    return this;
  };
  // (Test doubles of Phaser have no frames to size.)
  return typeof image.setFrame === "function"
    ? image.setFrame(image.frame)
    : image;
}
/**
 * Show `key` on a rig image, turning about `origin`, mirrored or not. Phaser
 * mirrors a frame across its raster's width, not across the narrower one a
 * sharper texture is drawn at, so on a stage or in the comic a mirrored part
 * landed whole widths off the body: its origin makes up the difference. In
 * battle (resolution 1) that is nothing.
 */
export function showTexture(
  image: Phaser.GameObjects.Image,
  key: string,
  origin: readonly [number, number],
  flipX: boolean,
) {
  image.setTexture(key);
  turnAbout(image, origin, flipX);
}
/** Turn `image` about `origin` in the texture it shows, mirrored or not. */
export function turnAbout(
  image: Phaser.GameObjects.Image,
  [x, y]: readonly [number, number],
  flipX: boolean,
) {
  image.setFlipX(flipX);
  image.setOrigin(x + mirrorShift(image, flipX), y);
}
/** Said by a texture's manager when its raster is swapped for a finer or a
 *  coarser one: the texture, and its resolution before and now. */
const RASTER_SWAPPED = "tt-raster-swapped";

/** Draw `texture` at `resolution` from now on, its raster's size already in
 *  its frame; images that mirror it follow (keepMirroredInPlace). */
export function setResolution(
  texture: Phaser.Textures.Texture,
  resolution: number,
) {
  const source = texture.source[0],
    before = source.resolution;
  if (resolution === before) return;
  source.resolution = resolution;
  texture.manager?.emit(RASTER_SWAPPED, texture, before, resolution);
}

/**
 * Images on show in `scene` that mirror a texture stay where they are when its
 * raster is swapped: `showTexture` put them there for the raster of its time.
 * Without it ears and armour flew off whoever was drawn facing right, as a
 * window was made wider over a comic (2 Jan 2027). Returns its end.
 */
export function keepMirroredInPlace(scene: Phaser.Scene) {
  const swapped = (
    texture: Phaser.Textures.Texture,
    before: number,
    now: number,
  ) => {
    const visit = (objects: readonly Phaser.GameObjects.GameObject[]) => {
      for (const object of objects) {
        const { list } = object as Phaser.GameObjects.Container;
        if (list) visit(list);
        const image = object as Phaser.GameObjects.Image;
        if (image.flipX && image.texture === texture)
          image.setOrigin(image.originX + now - before, image.originY);
      }
    };
    visit(scene.children?.list ?? []);
  };
  scene.textures.on(RASTER_SWAPPED, swapped);
  return () => void scene.textures.off(RASTER_SWAPPED, swapped);
}

/** What mirroring adds to an image's origin, at its own raster's size. */
const mirrorShift = (image: Phaser.GameObjects.Image, flipX = image.flipX) =>
  flipX ? image.frame.source.resolution - 1 : 0;

/** The point `image` turns about, whatever raster it is drawn from. */
export const pivotOf = (image: Phaser.GameObjects.Image) =>
  [image.originX - mirrorShift(image), image.originY] as const;

/**
 * Turn `twin` about the point `image` turns about, mirrored as it is. Their
 * rasters can differ (the comic shrinks a part's, not its light's), and so
 * then do their origins: copied as it was, a mirrored part's light lay
 * widths off the body (owner, 31 Dec: a spear's glow over an empty field).
 */
export function turnLike(
  twin: Phaser.GameObjects.Image,
  image: Phaser.GameObjects.Image,
) {
  turnAbout(twin, pivotOf(image), image.flipX);
}

/** Show `key`, a part's copy (seat-cloth.ts, hugging-arms.ts), about its own pivot: the
 *  other side's drawing when `flipX`. */
export function showCopy(
  image: Phaser.GameObjects.Image,
  key: string,
  flipX: boolean,
) {
  const [x, y] = artOrigins.get(key)!;
  showTexture(image, key, [flipX ? 1 - x : x, y], flipX);
}
