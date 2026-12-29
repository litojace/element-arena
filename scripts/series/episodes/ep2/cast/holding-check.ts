/** Whether the paws that a pose says hold or push the box touch it: for
 *  draw-lines.mts. One that lies on its own belly leaves the box in the air. */
import type { BentArm, Point } from "../../../engine/arms";
import { hullOf } from "../../../engine/hull";
import type { Placed } from "../../../engine/stage";
import type { BoxView } from "../../../props/box-view";
import { CM } from "../kitchen/surfaces";
import { boxCorners, type HeldBox } from "./held-box";

/** So far a paw's own round end may be from the box, in cm. */
const NEAR = 0.8;

const toEdge = (p: Point, a: Point, b: Point) => {
  const [x, y] = [b.x - a.x, b.y - a.y],
    k = ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y),
    at = Math.min(1, Math.max(0, k));
  return Math.hypot(p.x - a.x - x * at, p.y - a.y - y * at);
};
/** How far a place is from a shape with those corners, 0 inside it. */
function awayFrom(corners: readonly Point[], p: Point) {
  let inside = false,
    away = Infinity;
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % corners.length];
    away = Math.min(away, toEdge(p, a, b));
    if (a.y > p.y !== b.y > p.y)
      if (p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x)
        inside = !inside;
  });
  return inside ? 0 : away;
}

export function holdingFaults(
  p: Placed,
  box: HeldBox,
  view: BoxView,
  arms: readonly (BentArm & { arm: string })[],
): string[] {
  const cm = p.tall / CM,
    corners = hullOf(boxCorners(p, box, view));
  return (box.by ?? (["armL", "armR"] as const)).flatMap((part) => {
    const bent = arms.find((it) => it.arm === part && it.who === p.id);
    if (!bent) return [`its ${part} is not drawn, and is to hold the box`];
    const gap = (awayFrom(corners, bent.paw) - bent.wide / 2) / cm;
    return gap > NEAR
      ? [`its ${part}'s paw is ${gap.toFixed(1)} cm from the box`]
      : [];
  });
}
