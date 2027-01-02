/**
 * Whether the story has the player's attention, for what comes up on the
 * Lobby by itself (lobby/hub.ts): its map or a comic is up, or it is on its
 * way from one of its screens to the next. In between, the Lobby shows for a
 * moment (a stage's room opens, the map loads its state again), and an
 * "Unlocked" sheet or a gift would jump in front of the next stage.
 */
import { PANEL_EVENT } from "../ui/panel-event";

let onTheWay = 0;

/** `work` takes the player from one of the story's screens to another. */
export async function toTheNextScreen<T>(work: () => Promise<T>): Promise<T> {
  onTheWay++;
  try {
    return await work();
  } finally {
    onTheWay--;
  }
}

export const storyInFront = () =>
  onTheWay > 0 || !!document.querySelector(".wm-screen, .story-comic");

/** Downloads the story's film waits for, under way. */
let filmWaits = 0;
/** `work` fetches what the film waits for: until it is done, or `longest` is
 *  over, what the player can't open yet leaves the line to it
 *  (filmOutOfTheWay). */
export async function firstOnTheLine(
  work: () => Promise<void>,
  longest: number,
) {
  filmWaits++;
  let limit: ReturnType<typeof setTimeout> | undefined;
  const over = new Promise<void>((done) => (limit = setTimeout(done, longest)));
  try {
    await Promise.race([work(), over]);
  } finally {
    clearTimeout(limit);
    filmWaits--;
  }
}

/** Between two looks at whether the story is out of the way (ms). */
const LOOK_AGAIN_MS = 1_000;
/** Resolves once `held` no longer holds. */
export const heldWhile = async (held: () => boolean) => {
  while (held()) await new Promise((done) => setTimeout(done, LOOK_AGAIN_MS));
};
/** For a download nobody waits for yet: it leaves the line to the story while
 *  that is in front. Resolves once it isn't, or `signal` ends the wait. */
export const storyOutOfTheWay = (signal?: AbortSignal) =>
  heldWhile(() => storyInFront() && !signal?.aborted);
/** For a download of what is `locked` to the player: it leaves the line to the
 *  film as well, while that waits for its own. */
export const filmOutOfTheWay = (locked: () => boolean) =>
  heldWhile(() => storyInFront() || (filmWaits > 0 && locked()));

/** They left the story and are on the Lobby again: what waited may come. */
export const storyLeft = () => document.dispatchEvent(new Event(PANEL_EVENT));
