/*
 * Whether the Lobby is free for something that comes up on its own and can
 * wait for another day: the story's premiere, a thank-you for the player.
 */
import { hubOpen, hubScene, lobby, lobbyBusy, lobbyNewsUp } from "../lobby/hub";
import { playModesOpen } from "../play-modes";
import { party } from "../party/party";
import { friendToOpen, myId, quickSearch, watching } from "./app-state";
import { pendingInvite } from "../invite";

/** This visit began on a link to a room or a friend: they came for that. */
const cameByLink =
  typeof location !== "undefined" && /[?&](room|friend)=/.test(location.search);

/** Whether the Lobby is free: never in a party, a queue or a room, over
 *  another screen, or before a popup that is due. */
export const lobbyFree = () =>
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
