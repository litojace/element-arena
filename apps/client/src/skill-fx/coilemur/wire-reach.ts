import type { Ability } from "@arena/shared";
import { INK } from "../../fx-bits/current";
import { floorLane } from "../../fx-bits/floor-lane";
import type { Fx } from "../../fx-engine";
import { warnedAt } from "../../ultimate-fx/floor-edge";

/** The way it is aimed, as wide as the aim preview draws it. */
const AIMED = 16;

/**
 * How far a wire reaches, as its warning: it takes whoever is nearest the aim
 * all the way round, so its true circle is drawn, and a slim line for the aim.
 * `k` 0..1.
 */
export function wireReach(
  fx: Fx,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  k: number,
) {
  const shown = warnedAt(k);
  floorLane(
    fx,
    {
      from: { x, y },
      to: {
        x: x + Math.cos(angle) * a.range,
        y: y + Math.sin(angle) * a.range,
      },
      width: AIMED,
      color,
    },
    0.1 + k * 0.14,
    0.7 * shown,
  );
  for (const [width, tone, alpha] of [
    [5.5, INK, 0.5],
    [2.5, color, 1],
  ] as const)
    fx.floorSolid
      .lineStyle(width, tone, alpha * shown)
      .strokeCircle(x, y, a.range);
}
