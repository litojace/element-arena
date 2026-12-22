/**
 * The names a story room gives its seats, in English (the server's; older
 * apps show them as they are): the client shows each in the player's
 * language (apps/client/src/story/story-names.ts).
 */

/** The title over an ally's name. */
export const STORY_ALLY_TITLE = "Ally";

/** An Echo's name: its champion's, then "Echo" ("Pangrove Echo"). */
export const storyEchoName = (champion: string) => `${champion} Echo`;
