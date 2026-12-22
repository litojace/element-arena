/**
 * The story mode ("The Eighth Note", docs/story/ on claude/story-design) is
 * being built behind this flag: nothing a player can reach opens any of it
 * while it is off. Development builds can open a comic to look at it
 * (story-dev.ts, `?story-comic=<id>`); production builds leave that out.
 */
export const STORY_MODE_ON = false;

/** Whether this build may open story screens at all. */
export const storyScreensAllowed = () => STORY_MODE_ON || import.meta.env.DEV;
