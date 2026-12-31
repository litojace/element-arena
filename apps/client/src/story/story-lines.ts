/**
 * The story's lines a room sends (`raid.message`, in English:
 * packages/shared/src/story/lines.ts) in the player's language, and how
 * long one stays in the raid's callout row. Any other message shows as it
 * was sent. A line's words are `story.line.<its key>`: a chapter's line
 * without them in its language files (i18n/areas/story/c<n>-en.ts…) fails
 * to compile here.
 */
import { shownBossWords } from "../../../../packages/shared/src/boss-shown-names";
import {
  beingRead,
  hearStoryLine,
  storyLineKey,
  type HeardLine,
} from "../../../../packages/shared/src/story/lines";
import { t } from "../i18n";

/** A server message in the player's language, when it is a story line. */
export function storyLine(message: string): string {
  const key = storyLineKey(message);
  return key ? t(`story.line.${key}`) : shownBossWords(message);
}

/** The last story line heard, and the room's time it was first seen. */
let heard: HeardLine | undefined;

/**
 * The callout for a story line sent mid-fight (an ally's trick on cue): the
 * line, in the player's language, for STORY_LINE_SECONDS after it is first
 * seen; undefined otherwise, and for any message that isn't a story line.
 */
export function recentStoryLine(
  message: string,
  now: number,
): string | undefined {
  heard = hearStoryLine(heard, message, now);
  return beingRead(heard, now) ? storyLine(message) : undefined;
}

/** Forget the last line heard (tests; a new room). */
export function resetStoryLines() {
  heard = undefined;
}
