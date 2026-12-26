/**
 * The lit bulbs along the stage's front and the runway's sides, behind whoever
 * stands in front of them.
 *
 * At night they are drawn after the night's shading, or it would darken them,
 * and so after everyone standing: they shone through a fighter at the stage's
 * edge. The bulbs somebody covers are drawn on a small sheet instead, whoever
 * covers them is cut out of them, and they are stamped where they are. Every
 * other bulb is drawn as before, and costs nothing more.
 *
 * The browser copies the whole sheet when it is stamped after being drawn on.
 * So it is drawn whole first, then stamped; it is packed close; and a place on
 * it is for all the bulbs one fighter covers, not for one bulb.
 */
import { canvas2d } from "../app/canvas2d";
import {
  drawFigure,
  figureBox,
  pixelBox,
  type FigureLook,
} from "./plaza-figure";
import { PLAZA_PET_PX } from "./plaza-pets";
import type { SeenBox } from "./plaza-in-view";

/** Someone who can stand in front of a bulb. */
export interface Cover {
  /** Where they stand: nearer the viewer than a bulb of a smaller y. */
  y: number;
  /** All they can be drawn on (Plaza px). */
  box: SeenBox;
  /** Draw them as this frame did, blending as the context does (they are cut
   *  out by it). */
  draw: (g: CanvasRenderingContext2D) => void;
}
/** A body drawn this frame, standing at `y`. */
export const bodyCover = (y: number, look: FigureLook): Cover => ({
  y,
  box: figureBox(look),
  draw: (g) => {
    g.globalAlpha = look.seen;
    drawFigure(g, look);
    g.globalAlpha = 1;
  },
});

/** A pet standing at its spot, drawn again by `draw` (its glow and aura may
 *  reach a pet's width past it). */
export const petCover = (
  { x, y }: { x: number; y: number },
  draw: Cover["draw"],
): Cover => ({
  y,
  box: {
    x0: x - PLAZA_PET_PX,
    y0: y - 2 * PLAZA_PET_PX,
    x1: x + PLAZA_PET_PX,
    y1: y + PLAZA_PET_PX / 2,
  },
  draw,
});

/** A bulb: its spot and how far its light reaches (Plaza px). */
export interface CoveredBulb {
  x: number;
  y: number;
  r: number;
}
const bulbBox = ({ x, y, r }: CoveredBulb): SeenBox => ({
  x0: x - r,
  y0: y - r,
  x1: x + r,
  y1: y + r,
});
/** Who of `covers` stands in front of `bulb`, and may be drawn over it. */
export function coversOf(bulb: CoveredBulb, covers: readonly Cover[]) {
  const b = bulbBox(bulb);
  return covers.filter(
    ({ y, box }) =>
      y > bulb.y &&
      box.x0 < b.x1 &&
      box.x1 > b.x0 &&
      box.y0 < b.y1 &&
      box.y1 > b.y0,
  );
}

/** One way a bulb is drawn, and how that is laid on the scene. */
export interface BulbLayer<B> {
  blend: GlobalCompositeOperation;
  paint: (g: CanvasRenderingContext2D, bulb: B) => void;
}

/** A bulb somebody covers, and all who do. */
export interface HiddenBulb<B extends CoveredBulb> {
  bulb: B;
  covers: readonly Cover[];
}
/** The hidden bulbs, together by the first of those who cover each: those of
 *  one fighter, everyone in front of any of them, and the box they fill. */
export function groupHidden<B extends CoveredBulb>(
  hidden: readonly HiddenBulb<B>[],
) {
  const groups = new Map<
    Cover,
    { bulbs: B[]; covers: Set<Cover>; box: SeenBox }
  >();
  for (const { bulb, covers } of hidden) {
    const box = bulbBox(bulb),
      group = groups.get(covers[0]);
    if (!group) {
      groups.set(covers[0], { bulbs: [bulb], covers: new Set(covers), box });
      continue;
    }
    group.bulbs.push(bulb);
    for (const c of covers) group.covers.add(c);
    group.box = {
      x0: Math.min(group.box.x0, box.x0),
      y0: Math.min(group.box.y0, box.y0),
      x1: Math.max(group.box.x1, box.x1),
      y1: Math.max(group.box.y1, box.y1),
    };
  }
  return [...groups.values()];
}

/** Boxes packed on shelves, the tall ones first: where each lies, and the
 *  room they take. */
export function pack(boxes: readonly { w: number; h: number }[]) {
  const wide = Math.max(
      ...boxes.map((b) => b.w),
      Math.ceil(Math.sqrt(boxes.reduce((sum, b) => sum + b.w * b.h, 0))),
    ),
    places: { x: number; y: number }[] = [];
  let x = 0,
    y = 0,
    shelf = 0,
    w = 0;
  for (const i of boxes
    .map((_b, i) => i)
    .sort((a, b) => boxes[b].h - boxes[a].h)) {
    if (x + boxes[i].w > wide) {
      x = 0;
      y += shelf;
      shelf = 0;
    }
    places[i] = { x, y };
    x += boxes[i].w;
    w = Math.max(w, x);
    shelf = Math.max(shelf, boxes[i].h);
  }
  return { places, w, h: y + shelf };
}

export function bulbCover(drawnBy: (q: CanvasRenderingContext2D) => void) {
  const sheet = document.createElement("canvas");
  let q: CanvasRenderingContext2D | null = null;
  /** The sheet's context, clear, with room for `w` by `h` px. */
  function clearSheet(w: number, h: number) {
    if (sheet.width < w || sheet.height < h) {
      sheet.width = Math.max(sheet.width, w);
      sheet.height = Math.max(sheet.height, h);
    }
    if (!q) drawnBy((q = canvas2d(sheet, "the Plaza's covered bulbs")));
    q.clearRect(0, 0, sheet.width, sheet.height);
    return q;
  }
  /** Draw the bulbs somebody stands in front of, each without what they hide
   *  of it, layer by layer. */
  return function drawHidden<B extends CoveredBulb>(
    g: CanvasRenderingContext2D,
    hidden: readonly HiddenBulb<B>[],
    layers: readonly BulbLayer<B>[],
  ) {
    if (!hidden.length) return;
    const m = g.getTransform(),
      groups = groupHidden(hidden),
      // Each layer of each group is a picture of its own.
      tiles = layers.flatMap((layer) =>
        groups.map((group) => ({ layer, group, at: pixelBox(m, group.box) })),
      ),
      { places, w, h } = pack(tiles.map(({ at }) => at)),
      to = clearSheet(w, h);
    to.imageSmoothingQuality = g.imageSmoothingQuality;
    tiles.forEach(({ layer, group, at }, i) => {
      const { x, y } = places[i];
      to.save();
      to.beginPath();
      to.rect(x, y, at.w, at.h);
      to.clip();
      // The scene's pixels, moved to its place.
      to.setTransform(m.a, m.b, m.c, m.d, m.e - at.x + x, m.f - at.y + y);
      for (const bulb of group.bulbs) layer.paint(to, bulb);
      to.globalAlpha = 1;
      to.globalCompositeOperation = "destination-out";
      for (const cover of group.covers) cover.draw(to);
      to.restore();
    });
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    tiles.forEach(({ layer, at }, i) => {
      const { x, y } = places[i];
      g.globalCompositeOperation = layer.blend;
      g.drawImage(sheet, x, y, at.w, at.h, at.x, at.y, at.w, at.h);
    });
    g.restore();
  };
}
