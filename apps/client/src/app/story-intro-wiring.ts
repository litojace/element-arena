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
import { PANEL_EVENT } from "../ui/hub-panel";
import { onMyStory, onStoryVisit } from "../story/my-story";
import { accountsUI } from "./app-state";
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

/** The account that said Later to the story, till the game opens again. */
let putOff: string | undefined;
/** They would rather not now: no film comes up by itself this visit. */
export function putOffPremiere() {
  putOff = accountsUI?.account?.id;
  dropReadyPremiere();
}
const isPutOff = () => !!putOff && putOff === accountsUI?.account?.id;

/**
 * The story's premiere, once per account: at the first free Lobby after the
 * story opens to them. Not free any more once it is ready: it waits for the
 * next one. True: it is on its way, or up.
 */
export function maybeShowPremiere(): boolean {
  if (premiere !== "none") return true;
  if (isPutOff() || !premiereDue() || !lobbyFree()) return false;
  premiere = "making";
  void playPremiere()
    .catch((error: unknown) =>
      console.error("story premiere: could not play", error),
    )
    .finally(() => (premiere = "none"))
    .then((choice) => {
      // Back on the Lobby: today's gift or a thank-you waited behind it.
      if (choice === "back") document.dispatchEvent(new Event(PANEL_EVENT));
    });
  return true;
}

const make = async () => {
  const { makePremiere } = await import("../story/premiere/premiere");
  return makePremiere(audio);
};
/** Made ahead (makePremiereReady), till it is shown or dropped. */
let ready: ReturnType<typeof make> | undefined;
/** Make the film while something else is read (the sheet that says the story
 *  is open), so it starts the moment they ask for it. */
export function makePremiereReady() {
  if (premiere !== "none" || ready || !premiereDue()) return;
  const mine = (ready = make());
  mine.catch((error: unknown) => {
    console.error("story premiere: could not be made ahead", error);
    if (ready === mine) ready = undefined;
  });
}
/** They won't watch it now: its pictures don't wait in memory. */
export function dropReadyPremiere() {
  const mine = ready;
  ready = undefined;
  // (One that failed has said so, above.)
  mine?.then((film) => film.close()).catch(() => {});
}
/** The one made ahead, if it is still of who they are; or one made now. */
async function madeFilm() {
  const mine = ready;
  ready = undefined;
  const film = await mine?.catch(() => undefined);
  if (film?.fits()) return film;
  film?.close();
  return make();
}

async function playPremiere() {
  const film = await madeFilm();
  const note = premiereDue();
  // Kept before it shows: what can't be remembered would come every time.
  // (Put off: they said Later while it was being made.)
  if (isPutOff() || !note || !lobbyFree() || !film.fits() || !note()) {
    film.close();
    return undefined;
  }
  premiere = "up";
  const choice = await film.show();
  if (choice === "start") openStoryFromLobby(STORY_CHAPTERS[0].stages[0].id);
  return choice;
}
