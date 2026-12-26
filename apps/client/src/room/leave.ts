import {
  accountsUI,
  inputSessionReady,
  myId,
  nextLockAttempt,
  raidRoomReturn,
  setInputSessionReady,
  setLocal,
  setMenuOpen,
  setMyId,
  setOwedSteps,
  setPending,
  setRaidRoomReturn,
  setSavingRoomPick,
  setScreen,
  setState,
  state,
  watching,
} from "../app/app-state";
import {
  party,
  partyLeader,
  setPartyRoomLeft,
  stopWatching,
} from "../party/party";
import { stopControls } from "../input/controls";
import { request } from "../net/request";
import { scene } from "../battle/arena-scene";
import { toast } from "../app/toast";
import { t } from "../i18n";
import { renderMenu } from "../lobby/menu";
import { $ } from "../app/dom";
import type { SessionDeps as Deps } from "../main";
import { backToYourFighter } from "./your-fighter";

/*
 * Leaving a room, a match or watching (docs/code-health-plan.md, step D9).
 * Moved out of main.ts as it was; what it uses of main.ts is handed over
 * once (bindLeave), right after the socket is made.
 */

// main.ts's part, bound once by bindLeave.
let lobbySelection!: Deps["lobbySelection"], socket!: Deps["socket"];
export function bindLeave(deps: Deps) {
  ({ lobbySelection, socket } = deps);
}

/** Leave the room (or stop watching); true once out, false when the server refused. */
export async function leave(returnToHub = true): Promise<boolean> {
  if (watching && !myId) {
    await stopWatching();
    return true;
  }
  // Stop at the request, including a slow reply or raid-hall load. A failed
  // leave can resume this same identity; a reconnect must earn its own gate.
  const inputBeforeLeave = inputSessionReady;
  const leavingConnection = socket.id;
  const leavingPlayer = myId;
  setInputSessionReady(false);
  stopControls();
  const returnToRaidHub = returnToHub
    ? state?.raid
      ? raidRoomReturn?.code === state.code
        ? raidRoomReturn
        : {
            boss: state.raid.boss,
            tab: "party" as const,
            spire: state.raid.spire ? ("climb" as const) : undefined,
          }
      : undefined
    : undefined;
  const leftCode = state?.code;
  // Back to the Raids screen: its code loads while the server answers, so
  // the Lobby and the screen are drawn together (no Lobby on its own for a
  // moment first, docs/loading-screens.md).
  const raidHall = returnToRaidHub
    ? accountsUI.loadRaids().catch(() => undefined)
    : undefined;
  const reply = await request("leave", {
    token: sessionStorage.getItem("arena-token"),
  });
  await raidHall;
  if (!reply.ok) {
    if (socket.id === leavingConnection && myId === leavingPlayer)
      setInputSessionReady(inputBeforeLeave);
    scene?.syncInputClock();
    toast(t("hub.toast.leaveFailed"), "error");
    return false;
  }
  // You stepped out of your party's room: you stay in the party, and the
  // Lobby offers Rejoin instead of pulling you straight back in.
  if (leftCode && party?.room?.code === leftCode && !partyLeader())
    setPartyRoomLeft(leftCode);
  setRaidRoomReturn(undefined);
  sessionStorage.removeItem("arena-token");
  backToYourFighter(lobbySelection);
  setSavingRoomPick("");
  nextLockAttempt();
  setState(undefined);
  setMyId("");
  setLocal(undefined);
  setPending([]);
  setOwedSteps(0);
  setScreen("");
  // The battle menu closes first: closing a dialog moves focus back, which
  // lays the page out at once, and after renderMenu that was the whole new
  // Lobby laid out inside the leave, on top of its own frame.
  $<HTMLDialogElement>("dialog").close();
  setMenuOpen(false);
  renderMenu();
  if (returnToRaidHub)
    await accountsUI.showRaids(
      returnToRaidHub.boss,
      returnToRaidHub.tab,
      returnToRaidHub.spire,
      undefined,
      true,
    );
  return true;
}
