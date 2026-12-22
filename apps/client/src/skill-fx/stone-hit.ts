import type Phaser from "phaser";
import { smoothstep } from "../animation/fade-curves";
import { dust, rocks } from "../fx-bits/earth";
import { roughStone, stoneOf } from "../fx-bits/stone";
import { fxFor } from "../fx-engine";
import { ease, type Shot } from "../fx-kits";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";

/**
 * An earth move lands on somebody: chips of stone knocked off, out to the
 * sides and down to the floor, clear of the face.
 */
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

export function stoneHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = stoneOf(color),
    floor = y + WORLD_ART.fighterFeet;
  rocks(fx, x, y, 4, [80, 200], [100, 220], { size: [1.6, 3] });
  dust(fx, x, floor - 4, 3, [30, 80], { size: [8, 13] });
  shot(fx.reduced ? 200 : LASTS, (k) => {
    const g = fx.stand(floor + 4),
      fade = 1 - smoothstep(0.5, 1, k);
    CHIPS.forEach((c, i) => {
      const t = Math.min(1, k * 1.5);
      roughStone(
        g,
        x + Math.sign(c.to) * 12 + (c.to - Math.sign(c.to) * 12) * ease(t),
        y +
          4 +
          (WORLD_ART.fighterFeet - 6 + c.at) * t * t -
          Math.sin(t * Math.PI) * c.up,
        c.r,
        i + ease(t) * 6,
        tones,
        { sides: 5, seed: 60 + i, alpha: fade },
      );
    });
  });
}
