/*
 * How the game tells of its story mode, wired to the app (story/intro/): the
 * Lobby's card follows the account's state, a visit to the world map is
 * noted, and the premiere (story/premiere/) plays once, on a Lobby with
 * nothing else in front. Nothing here does anything while story mode
 * doesn't show to this player (story/intro/my-moment.ts).
 */
import { STORY_CHAPTERS } from "../../../../packages/shared/src/story/catalog";
import { refreshLobby } from "../lobby/hub";
import { openStoryFromLobby } from "../lobby/menu";
import { noteStoryVisit, premiereDue } from "../story/intro/my-moment";
import type { ComicAudio } from "../story/comic/comic-sounds";
import { onMyStory, onStoryVisit } from "../story/my-story";
import { storyAtHand } from "../story/story-ahead";
import { storyLeft } from "../story/story-in-front";
import { lobbyFree } from "./lobby-free";
import { taughtThisVisit } from "./lobby-visit";

let audio: ComicAudio | undefined;
export function bindStoryIntro(deps: { audio: ComicAudio }) {
  audio = deps.audio;
  onMyStory(() => {
    refreshLobby();
    maybeShowPremiere();
  });
  onStoryVisit(noteStoryVisit);
}

/** The premiere is up, or its pictures are being made. */
let premiere: "none" | "making" | "up" = "none";
export const premiereUp = () => premiere === "up";
/** It is up, or about to be. */
export const premiereAhead = () => premiere !== "none";

/**
 * The story's premiere, once per account: at the first free Lobby after the
 * story opens to them, on a visit without the training or the tour. Not free
 * any more once it is ready: it waits for the next one.
 */
export function maybeShowPremiere() {
  if (premiere !== "none" || taughtThisVisit() || !premiereDue()) return;
  if (!lobbyFree()) return;
  premiere = "making";
  void playPremiere()
    .catch((error: unknown) =>
      console.error("story premiere: could not play", error),
    )
    .finally(() => (premiere = "none"))
    .then((choice) => {
      // Back on the Lobby: today's gift or a thank-you waited behind it.
      if (choice === "back") storyLeft();
    });
}

/**
 * "Start chapter 1" stands at its end, a few seconds in for who skips it: on
 * a slow line the clouds then stood for half a minute (2 Jan 2027). So what
 * comes behind it is on the device before the film is made. They play on
 * meanwhile; the downloads stop with the free Lobby and go on with the next.
 */
async function playPremiere() {
  await storyAtHand(lobbyFree);
  if (!premiereDue() || !lobbyFree()) return undefined;
  const { makePremiere } = await import("../story/premiere/premiere");
  const film = await makePremiere(audio);
  const due = premiereDue();
  // Kept before it shows: what can't be remembered would come every time.
  if (!due || !lobbyFree() || !film.fits() || !due.begins()) {
    film.close();
    return undefined;
  }
  premiere = "up";
  const choice = await film.show();
  due.ended();
  if (choice === "start") openStoryFromLobby(STORY_CHAPTERS[0].stages[0].id);
  return choice;
}
