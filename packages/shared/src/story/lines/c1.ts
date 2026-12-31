/**
 * Chapter 1's lines (lines.ts): Cragmuff's phase, "Hold the Mountain", and
 * its allies (apps/server/src/story/keepers/cragmuff.ts).
 */
export const C1_LINES = {
  /** "Hold the Mountain" begins (chapter 1's Keeper, T8). */
  notLooking: "It turned its back on you. It's holding the mountain up.",
  /**
   * Its circle landed without the player in it: the allies nudge them in
   * their own voices, never a narrator (the story review "The Eighth
   * Note", point 3). The first time, Terradon; from the second, Wombolder
   * (the answer arrow follows, story/keeper-phase.ts).
   */
  roomForOne: "Terradon: …Room for one more.",
  comingOrWhat: "Wombolder: Into the circle! Help us hold it up!",
  /**
   * The first Shared Meteor of each raid chapter that has one, before the
   * phase, a line that grows (03-chapter-1.md, "T8"): the first lands on
   * Terradon.
   */
  meteorShare: "Terradon: Mm. Heavy. Share it with me?",
  meteorSquish: "Wombolder: In the circle! Everybody squish!",
  /** Wombolder sits down in the circle, the first time. */
  scootOver: "Wombolder: Scoot over.",
  /** The player was in it: the stage is won. */
  sitsDown: "Cragmuff sits down.",
  /** Terradon's Stone shell stops a charge head-on, on cue (the allies' raid tricks). */
  terradonBlocks: "Terradon: Mm. Got it.",
  /** Wombolder rams Cragmuff into a pillar, on cue. */
  wombolderRams: "Wombolder: That pillar's mine!",
} as const;
