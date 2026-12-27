import type Phaser from "phaser";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import type { Follow, Shot } from "../../fx-kits";
import { landmark } from "../../fx-bits/landmarks";
import { HAIR } from "../../fire/burning";
import { SMOKE } from "../../fire/smoke";
import { fireTones } from "../../fire/tones";
import { flameTail, flare } from "../../ultimate-fx/flames";
import type { Pt } from "../../ultimate-fx/solids";

const FLARES = 240;
/**
 * Pyranda throws with her tail: the flame at its tip flares up as it kindles
 * what she lobs, and a puff of smoke rolls off either side of it.
 */
export function tailKindles(
  scene: Phaser.Scene,
  x: number,
  y: number,
  /** The way she throws, on screen: the flame leans after it. */
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = fireTones(color, "coals"),
    way = flicked(angle);
  shot(FLARES, (k) => {
    const tip = tailTip(at, x, y),
      // Behind her, so it never covers her face.
      g = fx.stand((at?.() ?? { y }).y - 2),
      { tall, alpha } = flare(k, 0.2, 0.4),
      left = smoothstep(0, 0.12, k) * alpha;
    fx.glow(tip.x, tip.y - 8, 26, tones.gold, 0.7 * left);
    for (const side of [-1, 1])
      fx.soft(
        tip.x + side * (5 + 13 * k),
        tip.y - 5 - 12 * k,
        13 + 17 * k,
        SMOKE[0],
        0.85 * left,
        1,
        // Behind her flame.
        g.depth - HAIR,
      );
    flameTail(
      g,
      tip.x,
      tip.y,
      7,
      34 * tall,
      way,
      fx.reduced ? 1 : k * 6,
      left,
      tones,
    );
  });
}

/** The way a lob leaves her tail: up, and a little after her aim. */
export const flicked = (angle: number) => -Math.PI / 2 + 0.35 * Math.cos(angle);

/** The tip of her tail, where her fire burns. */
export const tailTip = (at: Follow | undefined, x: number, y: number): Pt =>
  landmark(at, "pyranda", "tail") ?? { x, y: y - 10 };
