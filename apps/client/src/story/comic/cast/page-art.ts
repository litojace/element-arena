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
import {
  drawPieceAtShare,
  type AtlasPiece,
  type FrameEdge,
} from "../../../animation/shrunk-atlas";
import {
  pageTexture,
  type DesignPage,
  type PageMap,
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

/**
 * `rig`, its art shrunk to the size it stands at. `page` is what it is drawn
 * from (none: the classic drawing, as it is), `size` how big it draws a unit
 * of it, in rig units; `edge` a dark edge round it.
 */
export function fromItsPage(
  rig: ComicRig,
  scene: Phaser.Scene,
  page: DesignPage | undefined,
  size: number,
  edge?: PageEdge,
): ComicRig {
  if (!page) return rig;
  const { key } = page;
  const map = pageTexture(scene, page);
  const { frames } = map;
  // (A picture that failed is still coming: a shape stands in for it.)
  if (!scene.textures.exists(key)) return rig;
  const texture = scene.textures.get(key);
  const fit: PageFit = fits.get(texture) ?? {
    pieces: piecesOf(map),
    shares: new Map(),
  };
  fits.set(texture, fit);
  const densities = new Set(Object.values(frames).map(({ q }) => q));
  return {
    ...rig,
    parts: [...densities].map((q): RigPart => ({
      key: `${key}@${q}`,
      painted: q / size,
      setShare(share) {
        fit.shares.set(q, share);
        fit.edge = edge;
      },
    })),
    render(...frame) {
      rig.render(...frame);
      for (const image of shownIn(scene.children.list)) {
        if (image.texture !== texture) continue;
        const piece = fit.pieces.get(image.frame.name);
        if (!piece) continue;
        const { q } = frames[piece.name];
        drawPieceAtShare(
          texture,
          piece,
          fit.shares.get(q) ?? 1,
          fit.edge?.on.test(piece.name) ? fit.edge.at(q) : undefined,
        );
      }
    },
  };
}
