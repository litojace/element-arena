/**
 * Walking up to a fighter's side, not its back or front: from there the two
 * are seen whole, neither behind the other's body or name plate. What stands
 * in the way it goes round.
 */
import {
  RULES,
  blocked,
  move,
  type Vec,
} from "../../../../packages/shared/src/index.js";
import { roomAlong } from "../bot.js";
import { wayRound } from "./way-round.js";

/** Its place stands this clear of a wall (px): room to walk up to it. */
const CLEAR = RULES.radius + 4;
/**
 * Beside them it faces them, its back half out on the far side: a place with
 * this much round it keeps its tail off a stone (px).
 */
const BODY_ROOM = RULES.radius + 24;
/** At the corner it was going for, near enough to go on from (px). */
const AT_CORNER = 4;

export class BesideWalk {
  /** The side it comes to: 1 their right, -1 their left. */
  private side = 1;
  /** The corner it is rounding, until it is there. */
  private corner?: Vec;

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
   * once it is there. The nearer side, kept until it is well across, unless
   * only the other has room for it.
   */
  step(at: Vec, other: Vec, by: number) {
    if ((at.x - other.x) * this.side < -RULES.radius) this.side = -this.side;
    this.side = this.withRoom(other);
    const goal = () => {
      const wide = this.swing * Math.abs(other.y - at.y);
      const x = other.x + this.side * this.off;
      const wideX = x + this.side * wide;
      return blocked(wideX, other.y, CLEAR) ? x : wideX;
    };
    const place = { x: goal(), y: other.y };
    const next = this.wayTo(at, place);
    const dx = next.x - at.x,
      dy = next.y - at.y,
      left = Math.hypot(dx, dy),
      go = Math.min(by, left);
    if (left > 0.01) move(at, (dx / left) * go, (dy / left) * go);
    return Math.hypot(goal() - at.x, other.y - at.y) < 1;
  }
  /**
   * The side it goes on to: its own while its whole body has room there, or
   * there is no more on the other; one it can stand on over one it can't.
   */
  private withRoom(other: Vec) {
    for (const room of [BODY_ROOM, CLEAR])
      for (const side of [this.side, -this.side])
        if (!blocked(other.x + side * this.off, other.y, room)) return side;
    return this.side;
  }
  /** Its place, or the next corner round what stands before it. */
  private wayTo(at: Vec, place: Vec): Vec {
    if (roomAlong(at, place)) this.corner = undefined;
    else if (
      !this.corner ||
      Math.hypot(this.corner.x - at.x, this.corner.y - at.y) < AT_CORNER
    )
      this.corner = wayRound(at, place);
    return this.corner ?? place;
  }
}
