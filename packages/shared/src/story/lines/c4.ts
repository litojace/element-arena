/**
 * Chapter 4's lines (lines.ts): Snoozaku's phase, "Its Dream", and its
 * allies' tricks (docs/story/chapter-4.md on claude/story-design,
 * section 8).
 */
export const C4_LINES = {
  /** "Its Dream" begins: Snoozaku, in its sleep. */
  c4TooMany: "Snoozaku: mm… too many… bad ones…",
  /** Why Mind Maze doesn't help in the phase: the player reads it alone. */
  c4CantSeeIn: "Mystowl: That dream's all its own. I can't see in.",
  /** A wrong rune, or the moon gone dark: the phase starts again. */
  c4Again: "Astrabun: Again! I'll pound louder.",
  /** The last rune, the mochi, is stepped: the stage is won. */
  c4WakesUp: "Snoozaku wakes up.",
  /** Mystowl shows the team a new sequence, on cue (the allies' raid tricks). */
  c4MindMaze: "Mystowl: Saw it. Left is right. Right is… yes.",
  /** Astrabun hops onto a far rune pad when the clock is short, on cue. */
  c4MoonHop: "Astrabun: Here. There. Behind you.",
} as const;
