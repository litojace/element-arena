/**
 * Chapter 2's lines (lines.ts): Tidelotl's phase, "Nobody Leaves", and its
 * allies (apps/server/src/story/keepers/tidelotl.ts, nobody-leaves.ts).
 */
export const C2_LINES = {
  /** An ally comes to pop you out of a Bubble Prison; its line hides the raid's own hint to mash attack, so it says so too. */
  c2TidefinKeepMashing: "Tidefin: Keep mashing! I'm coming!",
  c2GlacelleKeepMashing: "Glacelle: Keep mashing. I'm on it.",
  /** Tidefin's Tide Double takes the dive on an island. */
  c2WhichOne: "Tidefin: Guess which one is me.",
  /** Glacelle's Frost Bloom on a stranded Tidelotl. */
  c2Pretty: "Glacelle: Pretty. Then very still.",
  /** "Nobody Leaves" begins (chapter 2's Keeper, T8). */
  c2TideOut: "The tide went out. All of it.",
  /** Each ally, popped out of its bubble. */
  c2TidefinOut: "Tidefin: Out! Thanks.",
  c2GlacelleOut: "Glacelle: Cold in there. Thanks.",
  /** The king's bubble crossed the reef line: once more. */
  c2Again: "Tidefin: Again. Faster.",
  /** The king is out of its bubble: the stage is won. */
  c2TideBack: "Tidelotl lets the tide come back.",
} as const;
