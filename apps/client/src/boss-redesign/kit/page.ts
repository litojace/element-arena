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
import { cellsFor } from "./canvas-cells";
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
/** Ask the scene's loader for the page's picture, if it ships as one. */
export function queuePage(scene: Phaser.Scene, page: DesignPage) {
  if (!page.picture || scene.textures.exists(page.key)) return;
  // The loader has its own copy from here: let the kept one go.
  takePrepainted(kept(page), () => undefined);
  scene.load.image(page.key, page.picture.url);
}
/** A page in a scene: its texture, and what is on it. */
export interface PlacedPage extends PageMap {
  texture: Phaser.Textures.Texture;
}
/** What is on each page's texture, once its frames are in. */
const ready = new WeakMap<Phaser.Textures.Texture, PageMap>();
/** Whose page each of them is. */
const owners = new WeakMap<Phaser.Textures.Texture, RaidBossId>();
/** A page whose picture is still to come: no pieces yet. */
const COMING: PageMap = { frames: {}, splits: {} };
/** Are the page's pieces there to draw? */
export const pageReady = (scene: Phaser.Scene, key: string) =>
  scene.textures.exists(key) && ready.has(scene.textures.get(key));
/** The pages of a boss that the scene has, their pieces in. */
export const pagesOf = (scene: Phaser.Scene, boss: RaidBossId) =>
  (Object.values(scene.textures.list) as Phaser.Textures.Texture[]).flatMap(
    (texture): PlacedPage[] => {
      const map = owners.get(texture) === boss && ready.get(texture);
      return map ? [{ ...map, texture }] : [];
    },
  );
/** The page as a texture of this scene, each piece a frame of it; none while its picture is coming. */
export function pageTexture(scene: Phaser.Scene, page: DesignPage): PageMap {
  const { boss, key, pieces, picture } = page;
  if (scene.textures.exists(key)) {
    const texture = scene.textures.get(key),
      known = ready.get(texture);
    if (known) return known;
    if (picture) return addFrames(scene, boss, texture, picture);
    scene.textures.remove(key);
  }
  if (picture) {
    fetchLate(scene, key, picture.url);
    return COMING;
  }
  const painted = takePrepainted(kept(page), () => paintAtlas(pieces()));
  // A plain image source (canvas-texture.ts): no pixel read-back.
  const texture = addCanvasTexture(scene.textures, key, painted.canvas);
  if (!texture) throw Error(`boss page "${key}": its texture was refused`);
  return addFrames(scene, boss, texture, painted);
}
function addFrames(
  scene: Phaser.Scene,
  boss: RaidBossId,
  texture: Phaser.Textures.Texture,
  page: PageMap,
): PageMap {
  const map = cellsFor(scene, page);
  for (const [name, f] of Object.entries(map.frames))
    texture.add(name, 0, f.x, f.y, f.w, f.h);
  ready.set(texture, map);
  owners.set(texture, boss);
  return map;
}
