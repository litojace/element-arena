/*
 * How the game tells of its story mode, wired to the app (story/intro/): the
 * Lobby's card follows the account's state, a visit to the world map is
 * noted, and the premiere (story/premiere/) plays once, on a Lobby with
 * nothing else in front. Nothing here does anything while story mode
 * doesn't show to this player (story/intro/my-moment.ts).
 */
import { STORY_CHAPTERS } from "../../../../packages/shared/src/story/catalog";
import {
  hubOpen,
  hubScene,
  lobby,
  lobbyBusy,
  lobbyNewsUp,
  refreshLobby,
} from "../lobby/hub";
import { openStoryFromLobby } from "../lobby/menu";
import { playModesOpen } from "../play-modes";
import { noteStoryVisit, premiereDue } from "../story/intro/my-moment";
import type { ComicAudio } from "../story/comic/comic-sounds";
import { onMyStory, onStoryVisit } from "../story/my-story";
import { party } from "../party/party";
import { friendToOpen, myId, quickSearch, watching } from "./app-state";
import { pendingInvite } from "../invite";

/** This visit began on a link to a room or a friend: they came for that. */
const cameByLink =
  typeof location !== "undefined" && /[?&](room|friend)=/.test(location.search);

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

/** Whether the Lobby is free for it: never in a party, a queue or a room,
 *  over another screen, or before a popup that is due. */
const lobbyFree = () =>
  !!lobby &&
  hubOpen() &&
  hubScene === "lobby" &&
  !myId &&
  !watching &&
  !quickSearch?.open &&
  (party?.members.length ?? 0) < 2 &&
  !cameByLink &&
  !friendToOpen &&
  !pendingInvite() &&
  !playModesOpen()?.open &&
  !document.querySelector(".raid-screen, .rooms-screen, .story-comic") &&
  !lobbyNewsUp() &&
  !lobbyBusy();

/**
 * The story's premiere, once per account: at the first free Lobby after the
 * story opens to them. Not free any more once it is ready: it waits for the
 * next one.
 */
export function maybeShowPremiere() {
  if (premiere !== "none" || !premiereDue() || !lobbyFree()) return;
  premiere = "making";
  void playPremiere()
    .catch((error: unknown) =>
      console.error("story premiere: could not play", error),
    )
    .finally(() => (premiere = "none"));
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
  if (!note || !lobbyFree() || !film.fits() || !note()) return film.close();
  premiere = "up";
  const choice = await film.show();
  if (choice === "start") openStoryFromLobby(STORY_CHAPTERS[0].stages[0].id);
}
