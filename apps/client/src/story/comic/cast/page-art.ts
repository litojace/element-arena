/**
 * A Keeper drawn from as many pixels as it fills. Its art is one page of
 * pieces painted for the raid (boss-redesign/kit/page.ts), far bigger than it
 * stands in most panels, and a canvas skips pixels of a picture it draws
 * under half its size (animation/shrunk-atlas.ts).
 *
 * A page holds hundreds of pieces, every view and face, and a panel shows a
 * few dozen: a piece is shrunk the first time it is on show.
 */
import type Phaser from "phaser";
import type { RaidBossId } from "../../../../../../packages/shared/src/raid-roster";
import {
  drawPieceAtShare,
  type AtlasPiece,
  type FrameEdge,
} from "../../../animation/shrunk-atlas";
import {
  pagesOf,
  type PageMap,
  type PlacedPage,
} from "../../../boss-redesign/kit/page";
import type { ComicRig, RigPart } from "./guest";

/** The pieces that have a dark edge, and what edge at `q` page px a unit. */
export interface PageEdge {
  on: RegExp;
  at(q: number): FrameEdge;
}

/** How a page's pieces are drawn in its scene. */
interface PageFit {
  /** By any of its cells' names. */
  pieces: ReadonlyMap<string, AtlasPiece>;
  /** The share of its size a piece is drawn from, by its page px a unit. */
  shares: Map<number, number>;
  edge?: PageEdge;
}
/** One a texture: every figure of a look shares its art. */
const fits = new WeakMap<Phaser.Textures.Texture, PageFit>();

/** The page's pieces, each with its cells placed from its first one's corner. */
export function piecesOf({ frames, splits }: PageMap) {
  const pieces = new Map<string, AtlasPiece>();
  for (const [name, first] of Object.entries(frames)) {
    if (pieces.has(name)) continue;
    const cells = (splits[name] ?? []).map((cell) => ({
      name: cell,
      dx: (first.ox - frames[cell].ox) * first.q,
      dy: (first.oy - frames[cell].oy) * first.q,
    }));
    const piece = { name, cells };
    pieces.set(name, piece);
    for (const cell of cells) pieces.set(cell.name, piece);
  }
  return pieces;
}

/**
 * Every picture on show in these, theirs in their containers too. (A
 * container out of sight counts: a rig puts its own back as the scene draws.)
 */
function* shownIn(
  list: readonly Phaser.GameObjects.GameObject[],
): Generator<Phaser.GameObjects.Image> {
  for (const it of list)
    if (it.type === "Container")
      yield* shownIn((it as Phaser.GameObjects.Container).list);
    else if (it.type === "Image") {
      const image = it as Phaser.GameObjects.Image;
      if (image.visible) yield image;
    }
}

/** How the pieces of `page` are drawn, for every figure on it. */
function fitOf(page: PlacedPage) {
  const known = fits.get(page.texture);
  if (known) return known;
  const fit: PageFit = { pieces: piecesOf(page), shares: new Map() };
  fits.set(page.texture, fit);
  return fit;
}

/** `page` in one part for each number of px a unit was painted in. */
const partsOf = (page: PlacedPage, size: number, edge?: PageEdge): RigPart[] =>
  [...new Set(Object.values(page.frames).map(({ q }) => q))].map((q) => ({
    key: `${page.texture.key}@${q}`,
    painted: q / size,
    setShare(share) {
      const fit = fitOf(page);
      fit.shares.set(q, share);
      fit.edge = edge;
    },
  }));

/** Draw a piece on show from as many pixels as it fills. */
function fitPiece({ texture, frames }: PlacedPage, fit: PageFit, name: string) {
  const piece = fit.pieces.get(name);
  if (!piece) return;
  const { q } = frames[piece.name];
  const edge = fit.edge?.on.test(piece.name) ? fit.edge.at(q) : undefined;
  drawPieceAtShare(texture, piece, fit.shares.get(q) ?? 1, edge);
}

/**
 * `rig`, its art shrunk to the size it stands at. It is drawn from the pages
 * its boss has in the scene by now (none: from the classic drawing, as it is);
 * `size` is how big it draws a unit of them, in rig units, and `edge` a dark
 * edge round it.
 */
export function fromItsPage(
  rig: ComicRig,
  scene: Phaser.Scene,
  boss: RaidBossId,
  size: number,
  edge?: PageEdge,
): ComicRig {
  const pages = pagesOf(scene, boss);
  if (!pages.length) return rig;
  return {
    ...rig,
    parts: pages.flatMap((page) => partsOf(page, size, edge)),
    render(...frame) {
      rig.render(...frame);
      for (const image of shownIn(scene.children.list)) {
        const page = pages.find(({ texture }) => texture === image.texture);
        if (page) fitPiece(page, fitOf(page), image.frame.name);
      }
    },
  };
}
