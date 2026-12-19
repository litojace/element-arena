/**
 * The story's lines a room sends (`raid.message`, in English:
 * packages/shared/src/story/lines.ts) in the player's language. Any other
 * message shows as it was sent.
 */
import {
  storyLineKey,
  type StoryLineKey,
} from "../../../../packages/shared/src/story/lines";
import { t, type MessageKey } from "../i18n";

const KEYS: Record<StoryLineKey, MessageKey> = {
  notLooking: "story.line.notLooking",
  formsAgain: "story.line.formsAgain",
  sitsDown: "story.line.sitsDown",
};

/** A server message in the player's language, when it is a story line. */
export function storyLine(message: string): string {
  const key = storyLineKey(message);
  return key ? t(KEYS[key]) : message;
}
