import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { smoothstep } from "../animation/fade-curves";
import { dust } from "../fx-bits/earth";
import { fxFor, type Fx } from "../fx-engine";
import { ease, type G } from "../fx-kits";
import type { HitFx } from "./move";

/**
 * A blow knocks pieces off whoever it lands on: out to the sides and down to
 * the floor, clear of the face. What the pieces are is the champion's own.
 */
export interface Chip {
  x: number;
  y: number;
  r: number;
  /** Radians, as it tumbles. */
  turn: number;
  seed: number;
  alpha: number;
}
const LASTS = 340;
/** Which way and how far each goes, how high (never up over the
 * face) and how much nearer the camera it lands. */
const CHIPS = [
  { to: -46, up: 13, r: 4.6, at: 2 },
  { to: -34, up: 5, r: 3.2, at: 9 },
  { to: -26, up: 9, r: 2.6, at: -5 },
  { to: 28, up: 7, r: 2.8, at: 10 },
  { to: 38, up: 12, r: 4.2, at: -4 },
  { to: 52, up: 6, r: 3.4, at: 4 },
];

export const chipsHit =
  (
    /** The pieces in this blow's colour: how to draw one of them. */
    pieceOf: (color: number) => (g: G, c: Chip) => void,
    /** Grit and the like, once, as it lands. */
    crumbs?: (fx: Fx, x: number, y: number) => void,
  ): HitFx =>
  (scene, x, y, color, shot) => {
    const fx = fxFor(scene),
      piece = pieceOf(color),
      floor = y + WORLD_ART.fighterFeet;
    crumbs?.(fx, x, y);
    dust(fx, x, floor - 4, 3, [30, 80], { size: [8, 13] });
    shot(fx.reduced ? 200 : LASTS, (k) => {
      const g = fx.stand(floor + 4),
        alpha = 1 - smoothstep(0.5, 1, k);
      CHIPS.forEach((c, i) => {
        const t = Math.min(1, k * 1.5);
        piece(g, {
          x: x + Math.sign(c.to) * 12 + (c.to - Math.sign(c.to) * 12) * ease(t),
          y:
            y +
            4 +
            (WORLD_ART.fighterFeet - 6 + c.at) * t * t -
            Math.sin(t * Math.PI) * c.up,
          r: c.r,
          turn: i + ease(t) * 6,
          seed: 60 + i,
          alpha,
        });
      });
    });
  };
