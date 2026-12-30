/**
 * The story mode ("The Eighth Note", docs/story/ on claude/story-design) is
 * being built behind this flag: nothing a player can reach opens any of it
 * while it is off. Development builds can open a comic to look at it
 * (story-dev.ts, `?story-comic=<id>`); production builds leave that out.
 *
 * Before it is turned on: play a whole chapter and then its Keeper's stage on
 * a real iPhone, watching that the page isn't closed for its memory
 * (docs/story-scenery.md, "Memory").
 */
export const STORY_MODE_ON = false;

/**
 * The server may open the story to one account before it opens to players
 * (an admin's: apps/server/src/story/access.ts). On the website only: the
 * apps are built without the story's content (build-tools/story-cut.ts,
 * leavesStoryOut). Spelled out here so the build drops the story's screens.
 */
export const storyMayOpenEarly = () =>
  import.meta.env.MODE !== "ios" && import.meta.env.MODE !== "android";

let openEarly = false;
/** What the server said for the account signed in now (story-finished-wiring.ts). */
export function setStoryOpenEarly(open: boolean) {
  openEarly = open;
}

/** Whether story screens may open: in this build, or for this account. */
export const storyScreensAllowed = () =>
  STORY_MODE_ON || import.meta.env.DEV || (storyMayOpenEarly() && openEarly);
