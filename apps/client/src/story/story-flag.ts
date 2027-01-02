/**
 * Story mode ("The Eighth Note", docs/story-opening.md) in this build: its
 * screens, its ways in and its content, in the game and in both phone apps
 * (build-tools/story-cut.ts leaves the content out of an app while this is
 * off). Whether a player gets it is the server's to say, for each account
 * (GET /api/story, apps/server/src/story/access.ts): until it has said yes
 * nothing of the story shows, so there is never a card that leads to a no.
 */
export const STORY_MODE_ON = true;

/**
 * With the mode off, the server may still open the story to one account (an
 * admin's). On the website only: the apps then carry no story content.
 * Spelled out here so such a build drops the story's screens.
 */
export const storyMayOpenEarly = () =>
  import.meta.env.MODE !== "ios" && import.meta.env.MODE !== "android";

/** Whether this account asks the server if the story is open to it. */
export const storyAsks = (isAdmin: boolean) =>
  STORY_MODE_ON || import.meta.env.DEV || (storyMayOpenEarly() && isAdmin);

let open = false;
/** What the server said for the account signed in now (server-word.ts). */
export function setStoryOpen(yes: boolean) {
  open = yes;
}

/** Whether story screens may open to whoever is signed in. */
export const storyScreensAllowed = () =>
  import.meta.env.DEV || ((STORY_MODE_ON || storyMayOpenEarly()) && open);
