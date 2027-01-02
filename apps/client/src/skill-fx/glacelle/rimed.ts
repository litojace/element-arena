import { iceTones, chips } from "../../fx-bits/crystal";
import { fxFor } from "../../fx-engine";
import { hash } from "../../fx-kits";
import type { HitFx } from "../move";

const LASTS = 0.4;

/**
 * Her cold biting whoever it hits: `count` chips of rime, `size` px, knocked
 * off low on the body so the face stays clear. They fall where they are.
 */
export const rimed =
  (count: number, size: number): HitFx =>
  (scene, x, y, color, shot) => {
    const fx = fxFor(scene),
      seed = hash(x + y * 3) * 60,
      ice = iceTones(color);
    shot(LASTS * 1000, (k) =>
      chips(
        (footY, aloft) => fx.stand(footY, aloft),
        { x, y: y + 9 },
        9,
        fx.lavish ? count : Math.ceil(count / 2),
        fx.reduced ? 12 : 26,
        size,
        k * LASTS,
        LASTS,
        seed,
        ice,
      ),
    );
  };
