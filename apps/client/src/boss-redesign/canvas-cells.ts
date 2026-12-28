// A piece cut in cells (kit/cells.ts) on a 2D canvas, as the story comics
// draw. A canvas softens every image's edge, so two cells that only meet let
// the background through in a hairline; a GPU (the raid) doesn't, and there
// they lap by a hair (LAP, kit/atlas.ts). Here they lap by a whole page pixel:
// the page keeps that much of the piece's own art round each cell (its RIM).
import type Phaser from "phaser";
import type { PageMap } from "./kit/page";

/** Phaser.CANVAS: this module only borrows Phaser's types. */
const CANVAS = 1;
/** The page's rim, less the hair a cell reaches into it already. */
const REACH = 0.94;

const lapped = new WeakMap<Phaser.Textures.Texture, PageMap>();

/** The page's pieces for this scene's renderer: on a canvas, cells that lap. */
export function cellsFor(
  scene: Phaser.Scene,
  key: string,
  map: PageMap,
): PageMap {
  const cut = Object.entries(map.splits);
  if (scene.sys.game.renderer.type !== CANVAS || !cut.length) return map;
  const texture = scene.textures.get(key),
    known = lapped.get(texture);
  if (known) return known;
  const frames = { ...map.frames };
  for (const name of cut.flatMap(([first, rest]) => [first, ...rest])) {
    const f = frames[name],
      wide = {
        ...f,
        x: f.x - REACH,
        y: f.y - REACH,
        w: f.w + REACH * 2,
        h: f.h + REACH * 2,
        ox: f.ox + REACH / f.q,
        oy: f.oy + REACH / f.q,
      };
    texture.get(name).setSize(wide.w, wide.h, wide.x, wide.y);
    frames[name] = wide;
  }
  const map2D = { frames, splits: map.splits };
  lapped.set(texture, map2D);
  return map2D;
}
