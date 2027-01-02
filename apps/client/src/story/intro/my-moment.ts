/**
 * The signed-in player's place in the story, for the game outside it: the
 * Lobby's card, PLAY's card, the premiere and the two small signs all ask
 * here. Undefined, and so nothing of the story shows, unless this build
 * shows the story to this player (story-entry.ts storyShown()), their level
 * has reached it and the server has said where they are.
 */
import { accountsUI } from "../../app/app-state";
import { levelNow } from "../../lobby/hub";
import { myStory, tellMyStory } from "../my-story";
import { storyLockedAt, storyShown } from "../world/story-entry";
import { newestOpen, storyNow, type StoryNow } from "./story-now";
import { noteTold, storyTold } from "./told";

const account = () => accountsUI?.account?.id;

export function myStoryNow(): StoryNow | undefined {
  const me = account(),
    state = myStory(),
    level = levelNow();
  if (!storyShown() || !me || !state) return undefined;
  // An unknown level isn't one that has reached it.
  if (level === undefined || storyLockedAt(level)) return undefined;
  return storyNow(state, storyTold(me).visited) ?? undefined;
}

/** The world map has opened with this player's state: what is open is seen. */
export function noteStoryVisit() {
  const me = account(),
    state = myStory();
  if (!me || !state) return;
  const newest = newestOpen(state);
  const told = storyTold(me);
  if (told.premiere && told.visited >= newest) return;
  noteTold(me, { premiere: true, visited: newest });
  tellMyStory();
}

/** Waiting for the story's first word: open to them, never visited. */
const untold = () => {
  const now = myStoryNow();
  return now?.moment === "before" && now.isNew ? account() : undefined;
};

/** Showings of the premiere that never got to their end (the app closed, a
 *  phone that can't take it) before it stops coming by itself. */
const PREMIERE_TRIES = 3;
export interface PremiereDue {
  /** It is about to show. False: that can't be kept, and it would come
   *  every time. */
  begins(): boolean;
  /** They ended it, by either button. */
  ended(): void;
}
/** The premiere, while it is due for this account. */
export function premiereDue(): PremiereDue | undefined {
  const me = untold();
  if (!me) return undefined;
  const { premiere, premiereTries } = storyTold(me);
  if (premiere || premiereTries >= PREMIERE_TRIES) return undefined;
  return {
    begins: () => noteTold(me, { premiereTries: premiereTries + 1 }),
    ended: () => void noteTold(me, { premiere: true }),
  };
}

/** The Lobby fighter's one line about it: true once, then never again. */
export function takeStoryQuip() {
  const me = untold();
  return !!me && !storyTold(me).quip && noteTold(me, { quip: true });
}

/** One match's results carry the story's line: `match`, the first to ask. */
export function storyNoteFor(match: string) {
  const me = untold();
  if (!me) return false;
  const { results } = storyTold(me);
  return results ? results === match : noteTold(me, { results: match });
}
