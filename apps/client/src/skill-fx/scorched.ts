import { fxFor } from "../fx-engine";
import { hash } from "../fx-kits";
import type { Burns } from "../fire/shapes";
import { fireTones } from "../fire/tones";
import { flameTongue, flare } from "../ultimate-fx/flames";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import type { HitFx } from "./move";

/** Whoever a fire move burns catches fire for a moment: `licks` flames at their
 * back and sides, never over the face. */
export const scorched =
  (licks: number, burns: Burns): HitFx =>
  (scene, x, y, color, shot, at) => {
    const fx = fxFor(scene),
      tones = fireTones(color, burns),
      seed = Math.round(x + y * 3);
    fx.burst({
      x,
      y,
      z: 20,
      count: fx.lavish ? 4 : 2,
      kind: "ember",
      color: [tones.gold, tones.body],
      speed: [50, 130],
      up: [80, 190],
      life: [0.3, 0.55],
      size: [1.2, 2],
      grav: 260,
    });
    shot(340, (k) => {
      const me = at?.() ?? { x, y },
        { tall, alpha } = flare(k, 0.16, 0.45),
        g = fx.stand(me.y - 2);
      for (let i = 0; i < licks; i++) {
        const off = licks > 1 ? (i / (licks - 1)) * 2 - 1 : 0;
        flameTongue(
          g,
          me.x + off * 25,
          me.y + WORLD_ART.fighterFeet - 6,
          8 + 3 * hash(seed + i),
          (34 + 14 * hash(seed + i * 5)) * tall,
          fx.reduced ? i : k * 7 + i * 2.1,
          alpha,
          { tones, seed: i },
        );
      }
    });
  };
