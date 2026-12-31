import { fireTones } from "../../fire/tones";
import { fxFor } from "../../fx-engine";
import type { HitFx } from "../move";
import { singedBy } from "./singed-by";
import { snapSpark } from "./snap-spark";

/** How long the mark lasts (ms), its size and how far under the middle of the
 * body it is (px): clear of the face and the health bar. */
const LASTS = 170,
  SIZE = 17,
  UNDER = 9;

/** Whoever the claws catch: one spark on the body, and a few embers. */
export const clawedBy: HitFx = (scene, x, y, color, shot, at) => {
  const fx = fxFor(scene),
    tones = fireTones(color, "molten");
  singedBy(scene, x, y, color, shot, at);
  shot(LASTS, (k) => {
    const on = at?.() ?? { x, y };
    snapSpark(
      fx.solid,
      { x: on.x, y: on.y + UNDER },
      Math.PI / 4,
      SIZE * Math.sin(Math.PI * k ** 0.6),
      tones,
    );
  });
};
