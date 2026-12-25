// A design's page of pieces in a scene: the picture it ships as, once the
// scene's loader has it (behind the loading screen), or painted on the spot
// when it ships none. A picture that isn't there is never painted instead
// (seconds on the main thread): it is asked for again, and its boss's shape
// stands in for it meanwhile (../stand-in/).
import type Phaser from "phaser";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { keepPrepainted, takePrepainted } from "../../boss-prepaint";
import { addCanvasTexture } from "../../canvas-texture";
import { paintAtlas, type Frame, type PieceSpec } from "./atlas";
import { fetchLate } from "../stand-in/late-page";
import type { Splits } from "./split";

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

/** Have the page at hand while the raid room waits: painted, or its file fetched. */
export function keepPage(page: DesignPage) {
  const { pieces, picture } = page;
  keepPrepainted(kept(page), () => {
    if (!picture) return paintAtlas(pieces());
    const image = new Image();
    image.src = picture.url;
    return image;
  });
}
/** Have the page at hand, its picture decoded, for a scene with no loader (a story comic). */
export async function readyPage(page: DesignPage) {
  const { picture } = page;
  if (picture) {
    const image = new Image();
    image.src = picture.url;
    try {
      await image.decode();
      keepPrepainted(kept(page), () => image);
    } catch (error) {
      console.warn(
        `boss page "${page.key}": ${picture.url} not ready: ${error}`,
      );
    }
  } else keepPage(page);
}
/** Its picture, if it was kept ahead and is here. */
function keptPicture(page: DesignPage) {
  const image = takePrepainted<HTMLImageElement | undefined>(
    kept(page),
    () => undefined,
  );
  return image?.complete && image.naturalWidth ? image : undefined;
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
/** A page whose picture is still to come: no pieces yet. */
const COMING: PageMap = { frames: {}, splits: {} };
/** Are the page's pieces there to draw? */
export const pageReady = (scene: Phaser.Scene, key: string) =>
  scene.textures.exists(key) && ready.has(scene.textures.get(key));
/** The page as a texture of this scene, each piece a frame of it; none while its picture is coming. */
export function pageTexture(scene: Phaser.Scene, page: DesignPage): PageMap {
  const { key, pieces, picture } = page;
  if (scene.textures.exists(key)) {
    const texture = scene.textures.get(key),
      known = ready.get(texture);
    if (known) return known;
    if (picture) return addFrames(texture, picture);
    scene.textures.remove(key);
  }
  if (picture) {
    const image = keptPicture(page);
    const texture = image && scene.textures.addImage(key, image);
    if (texture) return addFrames(texture, picture);
    fetchLate(scene, key, picture.url);
    return COMING;
  }
  const painted = takePrepainted(kept(page), () => paintAtlas(pieces()));
  // A plain image source (canvas-texture.ts): no pixel read-back.
  const texture = addCanvasTexture(scene.textures, key, painted.canvas);
  if (!texture) throw Error(`boss page "${key}": its texture was refused`);
  return addFrames(texture, painted);
}
function addFrames(
  texture: Phaser.Textures.Texture,
  { frames, splits }: PageMap,
): PageMap {
  for (const [name, f] of Object.entries(frames))
    texture.add(name, 0, f.x, f.y, f.w, f.h);
  const map = { frames, splits };
  ready.set(texture, map);
  return map;
}
