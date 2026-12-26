/**
 * One fighter's body as a Plaza frame draws it: its painted sprite, or its
 * parts rig (an emote move, or walking and breathing: plaza-gait.ts), at
 * that frame's place, bob, sway and squash.
 *
 * drawBody (plaza-scene.ts) works the look out once a frame and keeps it on
 * the body. Whatever draws that body again in the same frame (the runway's
 * night relight) draws the same look, never another picture of it: the
 * relight used to stamp the upright sprite over a body drawn on its rig, so
 * a Runway Model posing on the star showed twice, offset (owner, 19 Dec).
 * Drawn again part way (an alpha under 1), the look goes through a
 * FigureStamp: put together whole first, so its parts overlap solid.
 */

import { drawPlazaRig, type PlazaRig } from "./plaza-rig";
import type { EmotePose } from "./plaza-emote-moves";
import type { SeenBox } from "./plaza-in-view";
import { placeSprite, spriteRect } from "./plaza-sprite";
import { PLAZA_SPRITE_PX, PLAZA_SPRITE_TOP } from "./plaza-cosmetics";

/** How a body was drawn in one frame (drawFigure draws it again). */
export interface FigureLook {
  /** The frame it was worked out for (drawWorld's `time`). */
  time: number;
  /** Its sprite this frame (the front, or its view's), drawn when no rig. */
  sprite: CanvasImageSource;
  /** Its rig and that frame's pose, or null for the sprite. */
  rig: { rig: PlazaRig; pose: EmotePose } | null;
  /** Where its feet are drawn (a pair's step and the bob included). */
  x: number;
  feet: number;
  face: number;
  /** The sprite's sway and squash (a rig poses its own parts). */
  rot: number;
  sq: number;
  /** How much of it shows, 0 to 1 (plaza-cosmetics.ts `wearerSeen`). */
  seen: number;
}

/** Draw a body as `look` has it, at the context's alpha. */
export function drawFigure(g: CanvasRenderingContext2D, look: FigureLook) {
  if (look.rig)
    drawPlazaRig(
      g,
      look.rig.rig,
      look.rig.pose,
      look.x,
      look.feet,
      PLAZA_SPRITE_PX,
      PLAZA_SPRITE_TOP,
      look.face,
    );
  else
    drawSprite(
      g,
      look.sprite,
      look.x,
      look.feet,
      PLAZA_SPRITE_PX,
      look.face,
      look.rot,
      look.sq,
    );
}

/** Room round the sprite's frame for a rig's pose (a lean, an arm up),
 *  in sprite widths. */
const POSE_ROOM = 0.25;

/** All a look can be drawn on (Plaza px): the sprite's frame from its feet,
 *  mirrored either way, with room for a pose. */
export function figureBox(look: FigureLook): SeenBox {
  const r = spriteRect(PLAZA_SPRITE_PX),
    room = PLAZA_SPRITE_PX * POSE_ROOM,
    half = Math.max(-r.x, r.x + r.w) + room;
  return {
    x0: look.x - half,
    y0: look.feet + r.y - room,
    x1: look.x + half,
    y1: look.feet + r.y + r.h + room,
  };
}

/** The whole pixels a box of the Plaza lies on under `m` (any transform: its
 *  four corners). */
export function pixelBox(m: DOMMatrix, box: SeenBox) {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const [wx, wy] of [
    [box.x0, box.y0],
    [box.x1, box.y0],
    [box.x0, box.y1],
    [box.x1, box.y1],
  ]) {
    const px = m.a * wx + m.c * wy + m.e,
      py = m.b * wx + m.d * wy + m.f;
    x0 = Math.min(x0, px);
    y0 = Math.min(y0, py);
    x1 = Math.max(x1, px);
    y1 = Math.max(y1, py);
  }
  const x = Math.floor(x0),
    y = Math.floor(y0);
  return { x, y, w: Math.ceil(x1) - x, h: Math.ceil(y1) - y };
}

/**
 * Draws a look part way (alpha under 1) as one picture: the look is put
 * together at full strength in a scratch canvas, then stamped once. Each
 * rig part stamped part way by itself let the parts behind show through
 * those in front (a back piece through the head, the garment through the
 * tail), so a figure on its rig read see-through.
 *
 * The scratch canvas is drawn on the same pixel grid as the canvas it
 * stamps into (the same transform, moved by whole pixels), so the stamp
 * lines up with the body under it to the pixel. It is the size of one
 * figure, kept and reused (it only grows). Its pictures are shrunk as the
 * other canvas shrinks them: the same smoothing, and the same kept copies
 * (`drawnBy`, kept-pictures.ts).
 */
export function figureStamp(drawnBy: (q: CanvasRenderingContext2D) => void) {
  const scratch = document.createElement("canvas");
  let q: CanvasRenderingContext2D | null = null;
  /** Stamp `look` into `g` at `alpha` (g's transform: world to pixels). */
  function stamp(g: CanvasRenderingContext2D, look: FigureLook, alpha: number) {
    if (look.seen <= 0) return;
    const m = g.getTransform(),
      { x: ix, y: iy, w, h } = pixelBox(m, figureBox(look));
    if (w <= 0 || h <= 0) return;
    if (scratch.width < w || scratch.height < h) {
      scratch.width = Math.max(scratch.width, w);
      scratch.height = Math.max(scratch.height, h);
    }
    if (!q && (q = scratch.getContext("2d"))) drawnBy(q);
    if (!q)
      throw new Error(
        `plaza-figure: no 2D context for the relight's scratch canvas (${scratch.width}x${scratch.height})`,
      );
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalAlpha = 1;
    q.imageSmoothingQuality = g.imageSmoothingQuality;
    q.clearRect(0, 0, w, h);
    q.setTransform(m.a, m.b, m.c, m.d, m.e - ix, m.f - iy);
    drawFigure(q, look);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = alpha * look.seen;
    g.drawImage(scratch, 0, 0, w, h, ix, iy, w, h);
    g.restore();
  }
  return { stamp, canvas: scratch };
}
export type FigureStamp = ReturnType<typeof figureStamp>;

/**
 * A sprite `s` px wide with its feet at (x, y). The front art carries its
 * tail, lantern or staff on its right side, so as drawn it reads as walking
 * left: mirror it to walk right (it was mirrored to walk left, and everyone
 * seemed to walk backwards).
 */
export function drawSprite(
  g: CanvasRenderingContext2D,
  im: CanvasImageSource,
  x: number,
  y: number,
  s: number,
  face: number,
  rot: number,
  sq: number,
) {
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  g.scale((face > 0 ? -1 : 1) * (1 + sq), 1 - sq);
  placeSprite(g, im, s);
  g.restore();
}
