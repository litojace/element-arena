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
 */

import { drawPlazaRig, type PlazaRig } from "./plaza-rig";
import type { EmotePose } from "./plaza-emote-moves";
import { placeSprite } from "./plaza-sprite";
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
