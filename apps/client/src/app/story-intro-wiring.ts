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
import { onStoryAtHand, storyAtHand, TOO_LONG_MS } from "../story/story-ahead";
import { firstOnTheLine, storyLeft } from "../story/story-in-front";
import { lobbyJustFree, watchLobbyMoment } from "./lobby-moment";
import { taughtThisVisit } from "./lobby-visit";
import { clearPlainToast } from "./toast";

const noop = () => {};
let audio: ComicAudio | undefined;
export function bindStoryIntro(deps: { audio: ComicAudio }) {
  audio = deps.audio;
  onMyStory(() => {
    refreshLobby();
    maybeShowPremiere();
  });
  onStoryVisit(noteStoryVisit);
  onStoryAtHand(maybeShowPremiere);
  watchLobbyMoment();
}

/** The premiere is up, or its pictures are being made. */
let premiere: "none" | "making" | "up" = "none";
export const premiereUp = () => premiere === "up";
/** It is up, being made, or may be a moment from now. */
export const premiereAhead = () =>
  premiere !== "none" || (!!premiereDue() && lobbyJustFree());

/**
 * The story's premiere, once per account: as the Lobby comes free after the
 * story opens to them, on a visit without the training or the tour. Never
 * over somebody who has begun something there (lobby-moment.ts): not ready by
 * then, it waits for the next time the Lobby comes free.
 *
 * "Start chapter 1" stands at its end, a few seconds in for who skips it: on
 * a slow line the clouds then stood for half a minute (2 Jan 2027). So what
 * comes behind it is on the device first (story-ahead.ts). The Lobby's card
 * opens the map at any time, and the film can be played from there.
 */
export function maybeShowPremiere() {
  if (premiere !== "none" || taughtThisVisit() || !premiereDue()) return;
  if (!storyAtHand() || !lobbyJustFree()) return;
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

async function playPremiere() {
  const { makePremiere } = await import("../story/premiere/premiere");
  const making = makePremiere(audio);
  // (What is left of it, its song above all, comes before a duel's.)
  void firstOnTheLine(() => making.then(noop, noop), TOO_LONG_MS);
  const film = await making;
  const due = premiereDue();
  // Kept before it shows: what can't be remembered would come every time.
  if (!due || !lobbyJustFree() || !film.fits() || !due.begins()) {
    film.close();
    return undefined;
  }
  // (A line said on the way back to the Lobby would lie over its first words.)
  clearPlainToast();
  premiere = "up";
  const choice = await film.show();
  due.ended();
  if (choice === "start") openStoryFromLobby(STORY_CHAPTERS[0].stages[0].id);
  return choice;
}
