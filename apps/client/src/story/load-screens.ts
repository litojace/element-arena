/**
 * The story's screens (story-screens.ts), downloaded once: ahead, when the
 * server opens the story to this account (app/story-finished-wiring.ts), or
 * on the first use. A download that failed is tried again on the next.
 *
 * Refused while story screens are closed (story-flag.ts). A phone app built
 * with STORY_MODE_ON off never opens them, so it leaves the whole piece out.
 */
import { storyScreensAllowed } from "./story-flag";

type StoryScreens = typeof import("./story-screens");

let screens: Promise<StoryScreens> | undefined;

export function loadStoryScreens(): Promise<StoryScreens> {
  if (!storyScreensAllowed())
    return Promise.reject(new Error("load-screens: story screens are closed"));
  return (screens ??= import("./story-screens").catch((error: unknown) => {
    screens = undefined;
    throw error;
  }));
}
