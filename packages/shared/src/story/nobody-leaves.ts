/**
 * Chapter 2's story phase, "Nobody Leaves" (docs/story/chapter-2.md on
 * claude/story-design, section 8): its numbers, and what the room tells the
 * screen of it (`raid.story.rescue`). The room plays it in
 * apps/server/src/story/keepers/nobody-leaves.ts; the screen draws it in
 * apps/client/src/story/keepers/tidelotl-fx.ts.
 */
import { TIDEWYRM, type RaidState } from "../raid.js";

export const NOBODY_LEAVES = {
  /** It begins at this share of Tidelotl's health. */
  at: 0.05,
  /** The sea-star mosaic in the middle of the court, where it lands. */
  mosaic: { x: TIDEWYRM.home.x, y: TIDEWYRM.home.y },
  /** The sea walks out, and back in (s). */
  ebb: 2,
  flow: 1.4,
  /** How fast Tidelotl swims home under what is left of the sea (px/s). */
  swim: 420,
  /**
   * It is left behind halfway through the ebb, with the last of the sea
   * still running off, and lies there this long before it panics (s).
   */
  leftAt: 1,
  flop: 1.9,
  /** Between one friend's bubble and the next (s). */
  sealEvery: 0.4,
  /** The king's own bubble: twice a prison's size, three pips for each of you. */
  king: { radius: TIDEWYRM.prison.radius * 2, pipsEach: 3 },
  /** The dashed line of foam the king's bubble must not cross. */
  reefY: 200,
  /**
   * Your friends hurry to a spot each on either side of the king's way while
   * it flops, and are sealed there; a bubble that isn't there yet rolls on
   * (px/s). Never in one swing with the king, and short of the line, their
   * name plates clear of a phone's HUD and buttons.
   */
  friends: {
    roll: 240,
    /**
     * Between a friend's bubble and the king's, or two friends', at least
     * this much sand (px): one and a half of their bubbles, so nobody asks
     * whose a shot hits.
     */
    clear: TIDEWYRM.prison.radius * 3,
    spots: [
      { x: TIDEWYRM.home.x - 260, y: 330 },
      { x: TIDEWYRM.home.x + 260, y: 330 },
    ],
  },
  /** How long the king's bubble takes to get there (s); an Encore's is faster. */
  drift: 25,
  encoreDrift: 1.2,
  /** After enough lost goes: its speed against the first go's. */
  easedDrift: 0.7,
  /** Between two panicked volleys (s). */
  volley: { every: 3, encore: 2.5, eased: 4.5 },
  /** It hops back to the mosaic across the sand (px/s), once it is out. */
  hop: 300,
  /** The fifth island: how big it grows, and how long it takes (s). */
  island: { radius: 150, grows: 1.2 },
  /** Where it sits on the island: up from the middle, clear of your plates. */
  sits: { x: TIDEWYRM.home.x, y: TIDEWYRM.home.y - 45 },
  /** The last beat: at least this long on the island, at most `most` (s). */
  ending: { least: 2.6, most: 6 },
} as const;

/** What the screen needs of the phase, besides the raid's own state. */
export interface NobodyLeavesState {
  /** The player, whose three pips on the king's bubble only they can light. */
  you: string;
  /** The sea is on its way out, or back in, since `at` (room time). */
  sea: { out: boolean; at: number };
  /** The king's bubble, while it is in it; its pips by fighter id. */
  king?: { x: number; y: number; since: number; pips: Record<string, number> };
  /** The mosaic rises as a fifth island since then (room time). */
  islandAt?: number;
}

/** How much of the sea is left at `time` (1: all of it, 0: dry sand). */
export function seaLevel(rescue: NobodyLeavesState | undefined, time: number) {
  if (!rescue) return 1;
  const { out, at } = rescue.sea;
  const seconds = out ? NOBODY_LEAVES.ebb : NOBODY_LEAVES.flow;
  const p = Math.max(0, Math.min(1, (time - at) / seconds));
  const eased = p * p * (3 - 2 * p);
  return out ? 1 - eased : eased;
}

/** The sea has left Tidelotl lying: on the sand, in its bubble or on the fifth island. */
export const highAndDry = (raid: RaidState) =>
  !!raid.story?.rescue && !raid.submerged;
