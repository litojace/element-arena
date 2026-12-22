import { landmark } from "../../fx-bits/landmarks";
import type { Fx } from "../../fx-engine";
import type { Follow } from "../../fx-kits";
import { krakenArm } from "../../ultimate-fx/kraken-arm";
import type { Pt } from "../../ultimate-fx/solids";

/** Its hips above its feet, before its art is there to ask. */
const HIP = 12;

/** One of its arms, thrown out low over the floor from where it stands. */
export interface Reach {
  /** Its feet on the floor. */
  from: Pt;
  /** Where the arms leave its body, as it is posed now. */
  hips?: Pt;
  toward: number;
  /** How far over the floor its tip gets. */
  out: number;
  wide: number;
  /** How high it bows on the way, 0 (flat) to 1. */
  bow: number;
  sway: number;
  /** How far its tip has curled round (radians). */
  curl?: number;
  /** The edge its suckers keep to while it whips (kraken-arm.ts). */
  suckers?: 1 | -1;
}

export function throwArm(
  fx: Fx,
  r: Reach,
  color: number,
  alpha: number,
  rich: boolean,
) {
  if (r.out < 10 || alpha <= 0) return;
  const cos = Math.cos(r.toward),
    sin = Math.sin(r.toward),
    hips = r.hips ?? { x: r.from.x, y: r.from.y - HIP };
  krakenArm(
    // Sorted by where most of it is: over whoever stands behind it.
    fx.stand(r.from.y + sin * r.out * 0.5),
    {
      x: hips.x + cos * 9,
      y: hips.y + sin * 7,
      toward: r.toward,
      long: r.out * (1 + 0.16 * r.bow),
      wide: r.wide,
      rise: 0.75 * r.bow,
      bend: 1.5 * r.bow,
      sway: r.sway,
      curl: r.curl,
      suckers: r.suckers,
      sunk: 0,
    },
    color,
    alpha,
    rich,
  );
}

/** Shadopus now: its feet and its hips, on the move or where it stood. */
export function standing(at: Follow | undefined, x0: number, y0: number) {
  const { x, y } = at?.() ?? { x: x0, y: y0 };
  return {
    from: { x, y: y + 18 },
    hips: landmark(at, "shadopus", "hips"),
  };
}
