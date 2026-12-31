/**
 * How much of a lit bulb set into the ground shows past whoever stands in
 * front of it: along the stage's front and the runway's sides.
 *
 * At night the bulbs are drawn after the night's shading, or it would darken
 * them, and so after everyone standing: they shone through a fighter at the
 * stage's edge. A bulb behind somebody isn't drawn; at their outline it fades,
 * so it never blinks as they walk past. That is a look-up a bulb and no new
 * picture of anyone, so a crowd at the bulbs costs less to draw, not more.
 */
import { smoothstep } from "../animation/fade-curves";
import type { FigureLook } from "./plaza-figure";
import type { Point } from "./plaza-predict";
import { PLAZA_SPRITE_PX } from "./plaza-cosmetics";
import { PLAZA_PET_PX } from "./plaza-pets";
import { outlineFor, outsideBy } from "./plaza-outline";
import { SPRITE_W, spriteRect } from "./plaza-sprite";

/** Someone who can stand in front of a bulb. */
export interface Cover {
  /** Where they stand: nearer the viewer than a bulb of a smaller y. */
  y: number;
  /** How much of them shows, 0 to 1. */
  seen: number;
  /** How far a point is outside their outline (Plaza px; 0 inside). */
  gap: (at: Point) => number;
}

/** Where on its way out past an outline a bulb fades in (Plaza px): gone while
 *  its middle is behind them, whole once its glass is clear of them. */
const FADE = { from: 0.3, to: 3.3 };

/** How much of the bulb at `at` shows past `covers`, 0 to 1. */
export function bulbShown(at: Point, covers: readonly Cover[]) {
  let shown = 1;
  for (const { y, seen, gap } of covers)
    if (y > at.y)
      shown = Math.min(
        shown,
        1 - seen * (1 - smoothstep(FADE.from, FADE.to, gap(at))),
      );
  return shown;
}

/** A rig unit (plaza-rig.ts), and a sprite's place and units, in Plaza px. */
const R = (2 * PLAZA_SPRITE_PX) / 200,
  FRAME = spriteRect(PLAZA_SPRITE_PX),
  UNIT = FRAME.w / SPRITE_W;
const UPRIGHT = { x: 0, y: 0, sx: 1, sy: 1 };

/** A body drawn this frame, standing at `y`: its sprite's outline, moved and
 *  squashed as its pose is (its arms' own turns make no odds at this size). */
export function bodyCover(y: number, look: FigureLook): Cover {
  const outline = outlineFor(look.sprite),
    pose = look.rig?.pose ?? UPRIGHT;
  return {
    y,
    seen: look.seen,
    gap: (at) => {
      if (!outline) return Infinity;
      const out = look.face > 0 ? look.x - at.x : at.x - look.x,
        x = (out - pose.x * R) / pose.sx - FRAME.x,
        y = (at.y - look.feet - pose.y * R) / pose.sy - FRAME.y;
      return outsideBy(outline, x / UNIT, y / UNIT) * UNIT;
    },
  };
}

/** A pet standing at its spot: about as round as it is tall. */
export function petCover({ x, y }: Point): Cover {
  const half = PLAZA_PET_PX * 0.42;
  return {
    y,
    seen: 1,
    gap: (at) => Math.max(0, Math.hypot(at.x - x, at.y - (y - half)) - half),
  };
}
