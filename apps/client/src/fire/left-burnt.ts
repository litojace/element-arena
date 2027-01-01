import type { Mark, MarkLook } from "../floor-marks/mark";
import type { Fx } from "../fx-engine";
import { SINGED } from "../floor-marks/looks/fire";
import { SMOKE } from "./smoke";
import type { FireTones } from "./tones";
import type { Pt } from "../ultimate-fx/solids";

/** What a fire that has gone out leaves: its burn in the floor, and a wisp of
 * smoke off it unless it only singed. */
export function leftBurnt(
  fx: Fx,
  look: MarkLook,
  tones: FireTones,
  where: Omit<Mark, "look" | "color">,
) {
  fx.mark({ look, color: tones.body, ...where });
  if (look !== SINGED) lastSmoke(fx, where);
}
/** A wisp of smoke off a fire that has just gone out. */
export function lastSmoke(fx: Fx, where: Pt) {
  if (!fx.lavish) return;
  fx.burst({
    x: where.x,
    y: where.y,
    z: 6,
    count: 3,
    kind: "smoke",
    color: SMOKE,
    speed: [4, 18],
    up: [26, 52],
    life: [0.8, 1.3],
    size: [5, 9],
    drag: 1.2,
  });
}
