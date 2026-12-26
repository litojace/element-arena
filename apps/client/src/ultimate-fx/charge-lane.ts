import { mixColour } from "../animation/colour-cycle";
import {
  RUSH_LANE,
  alongLegs,
  laneSides,
  legsOf,
  type DashLeg,
} from "../battle/dash-path";
import { SAND } from "../fx-bits/earth";
import { SOIL_TONES } from "../fx-bits/soil";
import type { Fx } from "../fx-engine";
import type { Pt } from "./solids";

/**
 * The lane a charge will run, as its warning: bent where a wall bends it, and
 * as wide as it hits all the way round, so it is not squashed as the art on
 * the floor is.
 */
const PALE = mixColour(SAND, 0xffffff, 0.35);
/** How much wider its end ring starts out. */
const GATHERS = 22;
/** Arrows on a lane that no wall cuts short. */
const ARROWS = 5;

/** The lane's rounded end, from its one side to the other: filled as far as it
 * hits, not cut straight across its end ring. */
export function roundEnd(legs: readonly DashLeg[], end: Pt): Pt[] {
  const heading = legs[legs.length - 1].angle;
  return Array.from({ length: 13 }, (_, i) => {
    const angle = heading + Math.PI / 2 - (i / 12) * Math.PI;
    return {
      x: end.x + Math.cos(angle) * RUSH_LANE,
      y: end.y + Math.sin(angle) * RUSH_LANE,
    };
  });
}

/** The lane along `path`, `k` 0 to 1 of the way to going, and where it ends. */
export function chargeLane(
  fx: Fx,
  path: readonly Pt[],
  k: number,
  shown: number,
) {
  const floor = fx.floorSolid,
    legs = legsOf(path),
    end = path[path.length - 1],
    sides = laneSides(legs, RUSH_LANE);
  fx.essential(() => {
    if (sides.length)
      floor
        .fillStyle(SOIL_TONES.stone, (0.16 + 0.2 * k) * shown)
        .fillPoints(
          [...sides[0], ...roundEnd(legs, end), ...[...sides[1]].reverse()],
          true,
        );
    for (const [w, c, alpha] of [
      [5, SOIL_TONES.ink, 0.5],
      [2.4, PALE, 0.65 + 0.35 * k],
    ]) {
      floor.lineStyle(w, c, alpha * shown);
      for (const side of sides) floor.strokePoints(side);
      // Where it ends: a ring that tightens as the charge gathers.
      floor.strokeCircle(end.x, end.y, RUSH_LANE + (1 - k) * GATHERS);
    }
  });
}

/** Arrows running down the lane: the way it will go. */
export function chargeArrows(
  fx: Fx,
  path: readonly Pt[],
  range: number,
  shown: number,
) {
  const legs = legsOf(path),
    long = legs.reduce((sum, leg) => sum + leg.length, 0),
    arrows = Math.ceil((ARROWS * long) / range);
  for (let i = 0; i < arrows; i++) {
    const t = ((fx.reduced ? 0 : fx.time / 900) + i / arrows) % 1,
      tip = alongLegs(legs, (0.08 + 0.9 * t) * long);
    if (!tip) return;
    const [cos, sin] = [Math.cos(tip.angle), Math.sin(tip.angle)],
      barb = (side: number): Pt => ({
        x: tip.x - cos * 14 - sin * side,
        y: tip.y - sin * 14 + cos * side,
      });
    fx.floorSolid
      .lineStyle(5, PALE, 0.75 * shown * Math.sin(t * Math.PI) ** 0.5)
      .strokePoints([barb(-14), tip, barb(14)]);
  }
}
