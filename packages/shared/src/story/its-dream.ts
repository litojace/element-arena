/**
 * Chapter 4's story phase, "Its Dream" (docs/story/chapter-4.md on
 * claude/story-design, section 8), as numbers both sides read: the server
 * plays it (apps/server/src/story/keepers/snoozaku-dream.ts), the client
 * draws it (apps/client/src/story/keepers/).
 */
export const ITS_DREAM = {
  /** It begins at this share of Snoozaku's health. */
  at: 0.05,
  /** Runes the player reads; the step after them is the mochi. */
  runes: 3,
  /**
   * Where Snoozaku sleeps: north of the court's middle, which it leaves to
   * the mortar, and south enough to stay below a phone's raid HUD.
   */
  nest: { x: 800, y: 265 },
  /** Astrabun's mortar, the round of mochi on it: the last step. */
  mortar: { x: 800, y: 480, radius: 62 },
  /** How long the moon takes to go dark (s), by setting. */
  moon: { trail: 30, eased: 45, encore: 24 },
  /** The deck fades into the dream, and back, over this long (s). */
  fade: 1,
  /** From the squish to the end: it opens an eye, then the other, and yawns (s). */
  wakes: 2.4,
} as const;
