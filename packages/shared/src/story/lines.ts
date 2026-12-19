/**
 * The story's lines a room sends as it plays (`raid.message`), in English,
 * by key: the server sends the words (older apps show them as they are),
 * and the client shows each in the player's language by its key
 * (apps/client/src/story/story-lines.ts, `story.line.<key>`).
 */
export const STORY_LINES = {
  /** "Hold the Mountain" begins (chapter 1's Keeper, T8). */
  notLooking: "It isn't looking at you anymore.",
  /** Its circle landed without the player in it. */
  formsAgain: "It lands on them. They stand, and it forms again.",
  /** The player was in it: the stage is won. */
  sitsDown: "Cragmuff sits down.",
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
