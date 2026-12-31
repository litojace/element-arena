import type Phaser from "phaser";
import { fxFor, type Fx } from "./fx-engine";
import type { FxKit, HitShot } from "./fx-kits";
import { CREAM, INK, glitter } from "./fx-bits/light";
import { sunlinkCast } from "./ultimate-fx/sunlink";
/**
 * Light's own: the ribbon of Sunlink, and the hit of whatever is made of light
 * without one of its own. Lumoth's and Sunbara's moves are in skill-fx/.
 */
/** A four-point twinkle with a dark rim, solid body and white heart. */
function twinkle(
  fx: Fx,
  x: number,
  y: number,
  s: number,
  color: number,
  alpha = 1,
  rot = 0,
  points = 4,
) {
  const star = (r: number, inner: number) =>
    Array.from({ length: points * 2 }, (_, i) => {
      const a = rot + (i * Math.PI) / points - Math.PI / 2,
        d = i % 2 ? r * inner : r;
      return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
    });
  fx.solid
    .fillStyle(INK, 0.35 * alpha)
    .fillPoints(star(s * 1.18, points === 4 ? 0.3 : 0.45), true);
  fx.solid
    .fillStyle(color, alpha)
    .fillPoints(star(s, points === 4 ? 0.28 : 0.45), true);
  fx.solid
    .fillStyle(CREAM, alpha)
    .fillPoints(star(s * 0.5, points === 4 ? 0.3 : 0.45), true);
}
/** Horizontal lens-flare streak. */
function flare(
  fx: Fx,
  x: number,
  y: number,
  len: number,
  color: number,
  alpha: number,
) {
  fx.glow(x, y, len, color, alpha * 0.8, false, 0.05);
  fx.glow(x, y, len * 0.5, 0xffffff, alpha, false, 0.04);
}

function lightHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: HitShot,
) {
  const fx = fxFor(scene);
  glitter(fx, x, y, 8, color, 0.8);
  shot(fx.reduced ? 140 : 320, (k, x, y) => {
    twinkle(fx, x, y - 18, 14 * (1 - k * 0.6), color, 1 - k, k * 2);
    flare(fx, x, y - 18, 44 * (1 - k * 0.4), color, 0.9 * (1 - k));
  });
}

export const lightKit: FxKit = {
  cast: { sunlink: sunlinkCast },
  hit: { light: lightHit },
};
