/**
 * The story's lines a room sends as it plays (`raid.message`), in English,
 * by key: the server sends the words (older apps show them as they are),
 * and the client shows each in the player's language by its key
 * (apps/client/src/story/story-lines.ts, `story.line.<key>`).
 */
export const STORY_LINES = {
  /** "Hold the Mountain" begins (chapter 1's Keeper, T8). */
  notLooking: "It isn't looking at you anymore.",
  /**
   * Its circle landed without the player in it: the allies nudge them in
   * their own voices, never a narrator (the story review "The Eighth
   * Note", point 3). The first time, Terradon; from the second, Wombolder
   * (the answer arrow follows, story/keeper-phase.ts).
   */
  roomForOne: "Terradon: …Room for one more.",
  comingOrWhat: "Wombolder: You coming or what?",
  /**
   * The first Shared Meteor of each raid chapter that has one, before the
   * phase, a line that grows (03-chapter-1.md, "T8"): the first lands on
   * Terradon.
   */
  meteorShare: "Terradon: Mm. Heavy. Share?",
  meteorSquish: "Wombolder: Circle! Everybody squish!",
  /** Wombolder sits down in the circle, the first time. */
  scootOver: "Wombolder: Scoot over.",
  /** The player was in it: the stage is won. */
  sitsDown: "Cragmuff sits down.",
  /** Terradon's Stone shell stops a charge head-on, on cue (the allies' raid tricks). */
  terradonBlocks: "Terradon: Mm. Got it.",
  /** Wombolder rams Cragmuff into a pillar, on cue. */
  wombolderRams: "Wombolder: Pillar! Mine!",
} as const;
export type StoryLineKey = keyof typeof STORY_LINES;

const BY_WORDS = new Map(
  (Object.entries(STORY_LINES) as [StoryLineKey, string][]).map(
    ([key, words]) => [words, key],
  ),
);
/** The key of a story line the server sent, or none for any other message. */
export const storyLineKey = (message: string): StoryLineKey | undefined =>
  BY_WORDS.get(message);
