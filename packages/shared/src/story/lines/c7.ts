/**
 * Chapter 7's lines (lines.ts): the Storm Twins' phase, "One Beat", and
 * their allies' tricks (docs/story/chapter-7.md on claude/story-design,
 * section 8).
 */
export const C7_LINES = {
  /** "One Beat" begins (chapter 7's Keepers, T8). */
  c7Together: "Strike them together. Same moment.",
  /** Who strikes whom, before the first beat. */
  c7YoursIsFizz: "Coilemur: Crackle's mine. Fizz is yours. On the glow.",
  /** Every beat, as the ribbon brightens. */
  c7Count: "Voltkit: Three, two, one, zap!",
  /** The player struck Fizz before the beat: it is spent. */
  c7TooSoon: "Voltkit: Too fast! And that's ME saying it.",
  /** The beat went by without the player's strike. */
  c7Missed: "Coilemur: …Next one. With me.",
  /** Three missed: the ribbon snaps, and the phase starts again. */
  c7Again: "Voltkit: Zzt! Again!",
  /** Three in sync: the stage is won. */
  c7RingTogether: "The Twins ring together.",
  /** Coilemur pulls the Twins in and shortens a long Link Beam, on cue. */
  c7GroupHug: "Coilemur: Electromagnet! Everybody, group hug!",
  /** Voltkit takes a Chain Lightning meant for the player, on cue. */
  c7Mine: "Voltkit: Zzt! Mine!",
} as const;
