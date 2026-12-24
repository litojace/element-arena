/**
 * The names a story room gives its seats, in English (the server's; older
 * apps show them as they are): the client shows each in the player's
 * language (apps/client/src/story/story-names.ts).
 */
import type { StoryEscortId } from "./escort.js";

/** The title over an ally's name. */
export const STORY_ALLY_TITLE = "Ally";

/** What the stage's escort is called (escort.ts). */
export const STORY_ESCORT_NAMES: Record<StoryEscortId, string> = {
  fawnfare: "Fawnfare",
  mortar: "Mortar",
};

/** An Echo's name: its champion's, then "Echo" ("Pangrove Echo"). */
export const storyEchoName = (champion: string) => `${champion} Echo`;
