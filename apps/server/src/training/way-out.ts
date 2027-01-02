import {
  blocked,
  RULES,
  wayMove,
  WAYS,
  type Vec,
  type WayOut,
} from "../../../../packages/shared/src/index.js";

/*
 * Which ways a dash leaves the ice by, from where the player and the walls
 * really are (the training's `dash` step, docs/onboarding.md).
 */

/** The dash alone, the thumb let go at once. */
const DASH = RULES.dashSpeed * RULES.dashDuration;
/** Walls are felt for every so many px on the way. */
const STEP = 12;
/** How much a way off from the rival counts, next to a px further out. */
const FROM_RIVAL = 30;

/** Where a dash of a move ends; undefined when a wall is in its way. */
function landing(from: Vec, { dx, dy }: { dx: number; dy: number }) {
  for (let d = STEP; d < DASH + STEP; d += STEP) {
    const at = Math.min(d, DASH);
    if (blocked(from.x + dx * at, from.y + dy * at)) return undefined;
  }
  return { x: from.x + dx * DASH, y: from.y + dy * DASH };
}

/** Needs the room's own court in force (`blocked`): ask within its tick. */
export function findWayOut(
  me: Vec,
  rival: Vec,
  ice: Vec & { r: number },
  /** How far off the ice's middle still counts as in it. */
  reach: number,
): WayOut {
  // The whole of a way leaves, not only its middle.
  const leaves = (way: number) =>
    [-0.5, 0, 0.5].every((off) => {
      const at = landing(me, wayMove(way + off));
      return !!at && Math.hypot(at.x - ice.x, at.y - ice.y) > reach;
    });
  const gap = Math.hypot(me.x - rival.x, me.y - rival.y) || 1;
  const worth = (way: number) => {
    const { dx, dy } = wayMove(way),
      away = (dx * (me.x - rival.x) + dy * (me.y - rival.y)) / gap,
      out = Math.hypot(me.x + dx * DASH - ice.x, me.y + dy * DASH - ice.y);
    return out + away * FROM_RIVAL;
  };
  const all = Array.from({ length: WAYS }, (_, way) => way),
    open = all.filter(leaves),
    // One key, or a plain slide, where that will do.
    straight = open.filter((way) => way % (WAYS / 4) === 0);
  const from = [straight, open, all].find((ways) => ways.length)!;
  return {
    dir: from.reduce((best, way) => (worth(way) > worth(best) ? way : best)),
    open: open.reduce((bits, way) => bits | (1 << way), 0),
    ice: { x: ice.x, y: ice.y, r: ice.r },
  };
}
