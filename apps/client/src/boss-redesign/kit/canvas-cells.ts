// A piece cut in cells (cells.ts) on a 2D canvas, as the story comics draw.
// A canvas softens every image's edge, so two cells that only meet let the
// background through in a hairline; a GPU (the raid) doesn't, and there they
// lap by a hair (LAP, atlas.ts). Here they lap further, into the page pixel of
// the piece's own art that is kept round each cell (its RIM).
import type Phaser from "phaser";
import type { Frame } from "./atlas";
import type { PageMap } from "./page";

/** Phaser.CANVAS: this module only borrows Phaser's types. */
const CANVAS = 1;
/**
 * How far into its rim a cell reaches here, past what it does already (LAP):
 * enough to close the line, and not half the rim. A canvas blends in half a
 * pixel past what it is asked for, and right past the rim lies another piece,
 * which would leave a thread of itself beside the boss. Measured on the seven
 * bosses at the sizes a comic draws (docs/inkpurr-own-design/README.md).
 */
const REACH = 0.3;

const reaching = (f: Frame): Frame => ({
  ...f,
  x: f.x - REACH,
  y: f.y - REACH,
  w: f.w + REACH * 2,
  h: f.h + REACH * 2,
  ox: f.ox + REACH / f.q,
  oy: f.oy + REACH / f.q,
});

/** The page's pieces for this scene's renderer: on a canvas, cells that lap. */
export function cellsFor(
  scene: Phaser.Scene,
  { frames, splits }: PageMap,
): PageMap {
  if (scene.sys.game.renderer.type !== CANVAS) return { frames, splits };
  const lapped = { ...frames };
  for (const [first, rest] of Object.entries(splits))
    for (const name of [first, ...rest]) lapped[name] = reaching(frames[name]);
  return { frames: lapped, splits };
}
