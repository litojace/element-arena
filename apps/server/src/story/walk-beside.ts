/**
 * Walking up to a fighter's side, not its back or front: from there the two
 * are seen whole, neither behind the other's body or name plate.
 */
import {
  RULES,
  blocked,
  move,
  type Vec,
} from "../../../../packages/shared/src/index.js";

export class BesideWalk {
  /** The side it comes to: 1 their right, -1 their left. */
  private side = 1;

  /**
   * `off`: how far beside them its place is (px). `swing`: how much wider
   * it comes while still above or below them, for each px it has to go, so
   * it rounds their name plate rather than walking through it.
   */
  constructor(
    private readonly off: number,
    private readonly swing = 0,
  ) {}

  /**
   * Move `at` by at most `by` px towards its place beside `other`; true
   * once it is there. The nearer side, kept until it is well across, and
   * never in a wall.
   */
  step(at: Vec, other: Vec, by: number) {
    const wide = this.swing * Math.abs(other.y - at.y);
    const goal = () => other.x + this.side * (this.off + wide);
    if ((at.x - other.x) * this.side < -RULES.radius) this.side = -this.side;
    if (blocked(goal(), other.y)) this.side = -this.side;
    const dx = goal() - at.x,
      dy = other.y - at.y,
      left = Math.hypot(dx, dy),
      go = Math.min(by, left);
    if (left > 0.01) move(at, (dx / left) * go, (dy / left) * go);
    return left - go < 1;
  }
}
