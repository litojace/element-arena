/**
 * The story's lines a room sends as it plays (`raid.message`), in English,
 * by key: the server sends the words (older apps show them as they are),
 * and the client shows each in the player's language by its key
 * (apps/client/src/story/story-lines.ts, `story.line.<key>`).
 *
 * Each chapter's lines are its own file in lines/. Keys and words are each unique across chapters, since a line is
 * known by its words (tests/unit/story-lines.test.ts): from chapter 2 on, a
 * key starts with its chapter ("c2Again").
 */
import { C1_LINES } from "./lines/c1.js";
import { C2_LINES } from "./lines/c2.js";
import { C3_LINES } from "./lines/c3.js";
import { C4_LINES } from "./lines/c4.js";
import { C5_LINES } from "./lines/c5.js";
import { C6_LINES } from "./lines/c6.js";
import { C7_LINES } from "./lines/c7.js";
import { C8_LINES } from "./lines/c8.js";

/** Every chapter's lines: a new chapter adds its own here. */
export const STORY_LINES_BY_CHAPTER = [
  C1_LINES,
  C2_LINES,
  C3_LINES,
  C4_LINES,
  C5_LINES,
  C6_LINES,
  C7_LINES,
  C8_LINES,
] as const;

type AllOf<U> = (U extends unknown ? (u: U) => void : never) extends (
  all: infer A,
) => void
  ? A
  : never;
export const STORY_LINES = Object.assign(
  {},
  ...STORY_LINES_BY_CHAPTER,
) as AllOf<(typeof STORY_LINES_BY_CHAPTER)[number]>;
export type StoryLineKey = keyof typeof STORY_LINES;
/** A line's own words, as the server sends them. */
export type StoryLine = (typeof STORY_LINES)[StoryLineKey];

const BY_WORDS = new Map(
  (Object.entries(STORY_LINES) as [StoryLineKey, string][]).map(
    ([key, words]) => [words, key],
  ),
);
/** The key of a story line the server sent, or none for any other message. */
export const storyLineKey = (message: string): StoryLineKey | undefined =>
  BY_WORDS.get(message);

/**
 * How long a story line said mid-fight is read for, in the raid's callout
 * row (s of the room's clock): the client shows it that long
 * (apps/client/src/story/story-lines.ts), and the room lets no news take its
 * place meanwhile (apps/server/src/raid-news.ts).
 */
export const STORY_LINE_SECONDS = 3;

/** The story line a room's callout row holds, and when it was first there. */
export interface HeardLine {
  message: string;
  at: number;
}
/** The line heard once the row holds `message`: none when that is no story line. */
export function hearStoryLine(
  heard: HeardLine | undefined,
  message: string,
  now: number,
): HeardLine | undefined {
  if (!storyLineKey(message)) return undefined;
  return heard?.message === message && now >= heard.at
    ? heard
    : { message, at: now };
}
/** Whether a line heard is still being read. */
export const beingRead = (heard: HeardLine | undefined, now: number) =>
  !!heard && now - heard.at < STORY_LINE_SECONDS;
