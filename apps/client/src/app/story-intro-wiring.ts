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
import { lobbyFree } from "./lobby-free";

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

/**
 * The story's premiere, once per account: at the first free Lobby after the
 * story opens to them. Not free any more once it is ready: it waits for the
 * next one. True: it is on its way, or up.
 */
export function maybeShowPremiere(): boolean {
  if (premiere !== "none") return true;
  if (!premiereDue() || !lobbyFree()) return false;
  premiere = "making";
  void playPremiere()
    .catch((error: unknown) =>
      console.error("story premiere: could not play", error),
    )
    .finally(() => (premiere = "none"));
  return true;
}

async function playPremiere() {
  const { openPremiere } = await import("../story/premiere/premiere");
  const choice = await openPremiere(audio, () => {
    const note = premiereDue();
    // Kept before it shows: what can't be remembered would come every time.
    if (!note || !lobbyFree() || !note()) return false;
    premiere = "up";
    return true;
  });
  if (choice === "start") openStoryFromLobby(STORY_CHAPTERS[0].stages[0].id);
}
