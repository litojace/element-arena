/**
 * The story's screens and first pictures (world/map-ahead.ts), downloaded
 * from the Lobby before the player opens it, so the way in is short even on a
 * first visit. Only for a player the story is open to, or is about to be, only
 * while the Lobby or the Plaza shows (never in a match), and in the line of all
 * that is downloaded ahead (art/ahead-line.ts).
 */
import { ahead } from "../art/ahead-line";
import { levelNow } from "../lobby/hub";
import { savesData } from "../net/save-data";
import { premiereDue } from "./intro/my-moment";
import { loadStoryScreens } from "./load-screens";
import { myStory, onMyStory } from "./my-story";
import { storyLockedAt, storyShown } from "./world/story-entry";

/** How long the hub has been up first: its own pictures and the battle kit
 *  (lobby/hub.ts) are asked for before these. */
export const STORY_AHEAD_MS = 4_000;

/** A player who will soon have the story gets them too: it opens with the
 *  first win, and its film waits for what it leads to. */
const LEVELS_AHEAD = 1;
/** Coming for longer than this, they aren't waited for any more (ms). */
export const TOO_LONG_MS = 300_000;

let inHub = false;
/** Bumped to end the downloads under way. */
let run = 0;

const soonTheirs = () => {
  const level = levelNow();
  // An unknown level isn't one that is near it.
  return (
    level !== undefined && storyShown() && !storyLockedAt(level + LEVELS_AHEAD)
  );
};

/** When they were first asked for, and whether all have been. */
let askedAt: number | undefined;
let all = false;
const watchers = new Set<() => void>();
/** `told` runs when the first pictures have come. */
export const onStoryAtHand = (told: () => void) => void watchers.add(told);
/** What they see first needs no waiting for: it has come, or it is not worth
 *  waiting for (too slow a line; a player who saves data gets it on the way). */
export const storyAtHand = () =>
  all ||
  savesData() ||
  (askedAt !== undefined && performance.now() - askedAt > TOO_LONG_MS);

async function download() {
  const mine = ++run;
  const wanted = () => mine === run && inHub && soonTheirs();
  if (!myStory()) {
    all = false;
    askedAt = undefined;
  }
  if (!wanted() || !myStory()) return;
  // (Its film waits for them: they join the line at once.)
  if (!premiereDue())
    await new Promise((done) => setTimeout(done, STORY_AHEAD_MS));
  if (wanted()) await fetchFirst(wanted);
}

async function fetchFirst(wanted: () => boolean) {
  askedAt ??= performance.now();
  try {
    const { firstPictures, downloadPicture } = await loadStoryScreens();
    const story = myStory();
    if (!story) return;
    const pictures = firstPictures(story);
    // (The film's own places and waters are 3 MB: fetched only as it is
    // made, it missed the moment it may come, and waited for the next.)
    if (premiereDue())
      pictures.push(
        ...(await import("./premiere/premiere")).premierePictures(),
      );
    // (One at a time: a chapter's are big, and a dozen on their way held up
    // the duel pressed meanwhile for 10 s on 1.6 Mbps.)
    for (const picture of pictures) {
      if (!wanted()) return;
      await ahead("story", async () => {
        // (It may have waited its turn for a while.)
        if (wanted()) await downloadPicture(picture);
      });
    }
    if (!wanted()) return;
    all = true;
    for (const told of watchers) told();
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
