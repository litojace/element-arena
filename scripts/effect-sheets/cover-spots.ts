/**
 * Where a caster stands and aims round a block, so that its move passes
 * behind it, in front of it, over it, lands on it, or lands behind it
 * (cover.spec.ts).
 */
import {
  ARENAS,
  RULES,
  type ArenaId,
  type Rect,
  type Vec,
} from "@arena/shared";

/** One block of each court to cast round, by its place in the court's list. */
export const BLOCKS: Partial<Record<ArenaId, number>> = {
  // The mixing bowl: middling, on a flat board.
  "ember-forge": 0,
  // The pillar in the left lane: the tallest.
  "sandstorm-canyon": 0,
  // A bamboo planter: deep and low.
  classic: 5,
};
export function blockOf(court: ArenaId): Rect {
  const block = ARENAS[court].obstacles[BLOCKS[court] ?? 0];
  if (!block) throw new Error(`blockOf: "${court}" has no block to cast round`);
  return block;
}

export const WAYS = ["behind", "front", "down", "onto", "up"] as const;
export type Way = (typeof WAYS)[number];
/** Just clear of a block's side: a fighter's own room and a little more. */
const CLEAR = RULES.radius + 4;

export function spots({ x, y, w, h }: Rect, way: Way): { from: Vec; to: Vec } {
  const middle = { x: x + w / 2, y: y + h / 2 },
    back = y - CLEAR,
    fore = y + h + CLEAR;
  switch (way) {
    case "behind":
      return { from: { x: x - 60, y: back }, to: { x: x + w + 60, y: back } };
    case "front":
      return { from: { x: x - 60, y: fore }, to: { x: x + w + 60, y: fore } };
    case "down":
      return {
        from: { x: middle.x, y: back - 30 },
        to: { x: middle.x, y: fore + 30 },
      };
    case "up":
      return {
        from: { x: middle.x, y: fore + 30 },
        to: { x: middle.x, y: back - 30 },
      };
    case "onto":
      return { from: { x: x - CLEAR - 30, y: middle.y }, to: middle };
  }
}
