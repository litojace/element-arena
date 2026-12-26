import type { Ability } from "@arena/shared";
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { inBackOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { ease, type Follow, type G, type Shot } from "../../fx-kits";
import { clump, mossOf } from "./moss";

/**
 * What drops off Mossloth as it casts something far away: a few small things
 * hop down either side of it, so the press shows even where nothing comes of
 * it (a swap with nobody near).
 */
const LASTS = 360;
const DROPS = [
  { to: -30, up: 12, r: 3.8 },
  { to: -20, up: 7, r: 2.8 },
  { to: 24, up: 9, r: 3 },
  { to: 33, up: 13, r: 3.6 },
];
type Piece = (
  g: G,
  x: number,
  y: number,
  r: number,
  i: number,
  alpha: number,
) => void;

export const sheds =
  (pieceOf: (color: number) => Piece) =>
  (
    scene: Phaser.Scene,
    _a: Ability,
    x0: number,
    y0: number,
    _angle: number,
    color: number,
    shot: Shot,
    at?: Follow,
  ) => {
    const fx = fxFor(scene),
      piece = pieceOf(color),
      { x, y } = { ...(at?.() ?? { x: x0, y: y0 }) };
    shot(fx.reduced ? 220 : LASTS, (k) => {
      const t = fx.reduced ? 1 : Math.min(1, k * 1.6),
        // Off its back: never over a snout turned to the side.
        g = fx.stand(inBackOf(y)),
        alpha = 1 - smoothstep(0.55, 1, k);
      DROPS.forEach((d, i) =>
        piece(
          g,
          x + Math.sign(d.to) * 10 + (d.to - Math.sign(d.to) * 10) * ease(t),
          y +
            2 +
            (WORLD_ART.fighterFeet - 3) * t * t -
            d.up * Math.sin(t * 3.14),
          d.r,
          i,
          alpha,
        ),
      );
    });
  };

export const shedsMoss = sheds((color) => {
  const tones = mossOf(color);
  return (g, x, y, r, i, alpha) => clump(g, x, y, r, i, i, tones, alpha);
});
