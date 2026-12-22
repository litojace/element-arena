/**
 * The story's lines a room sends (`raid.message`, in English:
 * packages/shared/src/story/lines.ts) in the player's language, and how
 * long one stays in the raid's callout row. Any other message shows as it
 * was sent.
 */
import {
  storyLineKey,
  type StoryLineKey,
} from "../../../../packages/shared/src/story/lines";
import { t, type MessageKey } from "../i18n";

const KEYS: Record<StoryLineKey, MessageKey> = {
  notLooking: "story.line.notLooking",
  roomForOne: "story.line.roomForOne",
  comingOrWhat: "story.line.comingOrWhat",
  meteorShare: "story.line.meteorShare",
  meteorSquish: "story.line.meteorSquish",
  scootOver: "story.line.scootOver",
  sitsDown: "story.line.sitsDown",
  terradonBlocks: "story.line.terradonBlocks",
  wombolderRams: "story.line.wombolderRams",
};

/** A server message in the player's language, when it is a story line. */
export function storyLine(message: string): string {
  const key = storyLineKey(message);
  return key ? t(KEYS[key]) : message;
}

/** How long a story line sent mid-fight stays in the callout row (s of the room's clock). */
export const STORY_LINE_SECONDS = 3;

/** The last story line heard, and the room's time it was first seen. */
let heard: { message: string; at: number } | undefined;

/**
 * The callout for a story line sent mid-fight (an ally's trick on cue): the
 * line, in the player's language, for STORY_LINE_SECONDS after it is first
 * seen; undefined otherwise, and for any message that isn't a story line.
 */
export function recentStoryLine(
  message: string,
  now: number,
): string | undefined {
  if (!storyLineKey(message)) return undefined;
  if (heard?.message !== message || now < heard.at)
    heard = { message, at: now };
  return now - heard.at < STORY_LINE_SECONDS ? storyLine(message) : undefined;
}

/** Forget the last line heard (tests; a new room). */
export function resetStoryLines() {
  heard = undefined;
}
