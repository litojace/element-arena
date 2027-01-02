/**
 * The story's screens and first pictures (world/map-ahead.ts), downloaded
 * from the Lobby before the player opens it, so the way in is short even on a
 * first visit. Only for a player the story is open to, only while the Lobby or
 * the Plaza shows (never in a match), after what they need themselves, and one
 * picture at a time, last in the browser's queue.
 */
import { levelNow } from "../lobby/hub";
import { loadStoryScreens } from "./load-screens";
import { myStory, onMyStory } from "./my-story";
import { storyLockedAt, storyShown } from "./world/story-entry";

/** How long the hub has been up first: its own pictures and the battle kit
 *  (lobby/hub.ts) are asked for before these. */
export const STORY_AHEAD_MS = 4_000;

let inHub = false;
/** Bumped to end the downloads under way. */
let run = 0;

const openToThem = () => {
  const level = levelNow();
  // An unknown level isn't one that has reached it.
  return level !== undefined && storyShown() && !storyLockedAt(level);
};

/** All they see first in the story, on this device, one picture after another
 *  for as long as it is `wanted`. Rejects if the story's screens don't load. */
export async function storyAtHand(wanted: () => boolean = () => true) {
  const { firstPictures, downloadPicture } = await loadStoryScreens();
  const story = myStory();
  for (const picture of story ? firstPictures(story) : []) {
    if (!wanted()) return;
    await downloadPicture(picture);
  }
}

async function download() {
  const mine = ++run;
  const wanted = () => mine === run && inHub && openToThem();
  if (!wanted() || !myStory()) return;
  await new Promise((done) => setTimeout(done, STORY_AHEAD_MS));
  if (!wanted()) return;
  try {
    await storyAtHand(wanted);
  } catch (error) {
    // Offline or a new version: opening the story asks again, and says so.
    console.warn("story-ahead: the story's screens didn't load", error);
  }
}
// Its state comes after the Lobby does, and says what they see first.
onMyStory(() => void download());

/** The hub shows (and the player doesn't ask to save data), or it is gone. */
export function storyAhead(hub: boolean) {
  if (hub === inHub) return;
  inHub = hub;
  void download();
}
