import { fireTones } from "../../fire/tones";
import { fxFor } from "../../fx-engine";
import type { HitFx } from "../move";

/** Whoever a basic attack of fire hits gives off a few embers: no flames, so
 * their face and health bar stay clear. */
export const singedBy: HitFx = (scene, x, y, color) => {
  const { gold, body } = fireTones(color, "molten");
  fxFor(scene).burst({
    x,
    y,
    z: 14,
    count: 2,
    kind: "ember",
    color: [gold, body],
    speed: [60, 130],
    up: [60, 130],
    life: [0.18, 0.28],
    size: [1.2, 1.9],
    grav: 320,
  });
};
