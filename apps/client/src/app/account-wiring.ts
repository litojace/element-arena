import { invitedFriends } from "../party/party";
import {
  denHooks,
  giftState,
  hubScene,
  openRosterScreen,
  lobbySpire,
  plaza,
  rosterScreen,
  setHubScene,
  showGift,
  syncHub,
  termsStageNow,
  refreshLobby,
} from "../lobby/hub";
import { $ } from "./dom";
import { AccountUI } from "../accounts";
import {
  CHARACTERS,
  type CharacterId,
} from "../../../../packages/shared/src/index";
import {
  accountsUI,
  myId,
  replacedAccount,
  selected,
  setReplacedAccount,
  setScreen,
  setSelected,
  setWantedPlazaClosed,
  state,
  watching,
} from "./app-state";
import {
  askToJoinParty,
  inviteStands,
  noteInviteSent,
  party,
  partyLeader,
  setPartyCharacterSent,
  watchRoom,
} from "../party/party";
import { dialog } from "./dialog";
import { joinByCode } from "../room/rooms-list";
import { storyDoorOf } from "../raid-doors/story-door";
import { lobbyClear } from "../settings/help";
import { loadMastery } from "../results/match-results";
import {
  lobbyPlay,
  openStoryFromLobby,
  playModes,
  renderMenu,
  startAdventure,
  startRaid,
  startSpire,
} from "../lobby/menu";
import { refreshDenPicker } from "../lobby-den-picker";
import { rememberHomeFighter } from "../home-screen";
import { renderBattle } from "../battle/battle-hud";
import { renderRoom, reportPhoto } from "../room/room-view";
import { request } from "../net/request";
import { socketAuth } from "../networking/client-caps";
import { t } from "../i18n";
import { toast } from "./toast";
import { turnPushOff } from "../chat/push-setup";
import { waitForServer } from "../server-connection";
import type { AccountWiringDeps as Deps } from "../main";
import { onHidden } from "./lifecycle";
import { refreshMail } from "./mail-wiring";
import { newItems, syncNewItems } from "./new-marks-wiring";
import { refreshFinishedChapters } from "./story-finished-wiring";

/*
 * What your account's side of the game (accounts.ts, AccountUI) asks of
 * the rest of it (docs/code-health-plan.md, step D8): the hooks main.ts
 * gives AccountUI where it makes it, and the little each keeps. Moved out
 * of main.ts as they were; what they use of main.ts is handed over once
 * (bindAccountWiring), just before AccountUI is made.
 */

// main.ts's part, bound once by bindAccountWiring.
let announcements!: Deps["announcements"],
  audio!: Deps["audio"],
  backgroundExit!: Deps["backgroundExit"],
  chat!: Deps["chat"],
  guide!: Deps["guide"],
  iphoneAppOffer!: Deps["iphoneAppOffer"],
  leave!: Deps["leave"],
  roomInvites!: Deps["roomInvites"],
  socket!: Deps["socket"];
export function bindAccountWiring(deps: Deps) {
  // Away right after a tap: what was put on is saved all the same.
  onHidden(() => accountsUI?.wardrobe.leave());
  ({
    announcements,
    audio,
    backgroundExit,
    chat,
    guide,
    iphoneAppOffer,
    leave,
    roomInvites,
    socket,
  } = deps);
}

let authConnectionAttempt = 0;
let accountShown = "";
/** Your dens as the Lobby last showed them (accountsUI's onChange). */
let densShown = "";

/** AccountUI's hooks, made once, where main.ts makes AccountUI. */
export function accountHooks(): ConstructorParameters<typeof AccountUI>[0] {
  return {
    selectedCharacter: () => selected,
    fighterPage: (id) => openRosterScreen(id),
    newItems: newItems(),
    giftState,
    openGift: () => showGift(true),
    reportPhoto: (photo, name) => reportPhoto(photo, name),
    // Match history's "Play the Hard bot again": the bot bar's own start.
    playBot: (level) => void lobbyPlay(`bot-${level}`),
    chooseFighter: (id) => {
      if (id === selected) return;
      setSelected(id);
      rememberHomeFighter(id);
      renderMenu();
      syncHub();
    },
    // Logged in on another device: its last pick, unless a room holds yours.
    restoreFighter: (id) => {
      if (id === selected || state) return;
      setSelected(id);
      rememberHomeFighter(id);
      renderMenu();
      syncHub();
    },
    toLobby: () => setHubScene("lobby"),
    lobbyClear,
    // On the Plaza your card opens over it, not back in the Lobby.
    profileHost: () =>
      hubScene === "plaza" && document.body.dataset.hubScene === "plaza"
        ? (document.querySelector<HTMLElement>(".plaza-layer") ?? undefined)
        : undefined,
    openDialog: dialog,
    startRaid: (boss, options) => void startRaid(boss, options),
    startSpire: (options) => void startSpire(options),
    // Back from Raids or the Spire opened from PLAY: PLAY again, unless it
    // can't open now (a coached first match, a party member who follows).
    playModes: (tab) => {
      const g = guide.view();
      const size = party?.members.length ?? 0;
      if ((g.active && !g.done.bot) || (size > 1 && !partyLeader())) return;
      playModes("quick", tab);
    },
    storyDoor: storyDoorOf,
    toStory: openStoryFromLobby,
    raidParty: () => {
      const me = accountsUI.account?.id;
      return {
        party:
          party && party.members.length > 1
            ? party.members.map((m) => ({
                id: m.id,
                name: m.name,
                character: (Object.hasOwn(CHARACTERS, m.character)
                  ? m.character
                  : "voltkit") as CharacterId,
                leader: m.id === party!.leader,
                me: m.id === me,
              }))
            : [],
        leader: !party || party.members.length < 2 || partyLeader(),
        inRoom: !!myId,
      };
    },
    askToJoin: (playerId) => askToJoinParty(playerId),
    inviteToParty: async (playerId) => {
      const reply = await request("party-invite", {
        playerId,
        character: selected,
      });
      if (reply.ok) setPartyCharacterSent(selected);
      if (inviteStands(reply)) noteInviteSent(playerId, false);
      return { ok: !!reply.ok, error: reply.error };
    },
    invitedFriends,
    startAdventure: (mode) => void startAdventure(mode),
    joinRoom: (code) => void joinByCode(code),
    friendsRoom: () => ({
      code: myId && state?.phase === "lobby" ? state.code : undefined,
      canCreate: !myId && !watching,
      canInvite:
        !!myId &&
        state?.phase === "lobby" &&
        !state.practice &&
        !state.vsBot &&
        state.players.length < ((state.mode ?? "duel") === "duel" ? 2 : 4),
    }),
    inviteFriend: async (playerId) => {
      const reply = await request("room-invite", { playerId });
      if (inviteStands(reply)) noteInviteSent(playerId, true);
      return reply;
    },
    // In a private room Friends takes the picker's place; closing it brings
    // the picker back (UI remodel step 6).
    messageFriend: (id, name) => chat.openFriend(id, name),
    friendsHost: () =>
      myId && !watching
        ? ($("menu").querySelector<HTMLElement>(":scope > .room-screen") ??
          undefined)
        : undefined,
    onFriendsClosed: () => {
      if (myId && !watching && $("menu").querySelector(":scope > .room-screen"))
        renderRoom(false);
    },
    watchRoom: (code) => {
      if (myId) return toast(t("hub.toast.leaveRoomFirst"), "warn");
      void watchRoom(code);
    },
    notify: toast,
    bought: () => audio.menu("buy"),
    announce: (list) => announcements.receive(list),
    beforeSignOut: async () => {
      roomInvites.clear();
      if (plaza) {
        setWantedPlazaClosed(true);
        plaza.close();
        setWantedPlazaClosed(false);
      }
      if (myId) await leave(false);
    },
    onSession: (token, accountId) => {
      const attempt = ++authConnectionAttempt;
      if (!token) roomInvites.clear();
      // Signed out: this device stops getting the last player's notifications.
      if (!token) void turnPushOff();
      if (!token || (accountId && accountId !== replacedAccount)) {
        setReplacedAccount(null);
        sessionStorage.removeItem("arena-session-replaced");
      }
      const previous = (
        socket.auth as { accessToken?: string | null } | undefined
      )?.accessToken;
      socket.auth = socketAuth(token);
      if (replacedAccount) return;
      // Already connecting or connected with this login: nothing to do. A
      // second connect() while the first waits for the server sends the
      // CONNECT again on the same connection, which the server once took for
      // another device ("Playing on another device" on the sign-up
      // confirmation link, which announces the login twice; 25 Nov 2026).
      if (previous === token && socket.active) return;
      if (previous !== token) socket.disconnect();
      void waitForServer()
        .then(() => {
          // A sign-out/auth switch cancels older attempts. Token refreshes keep
          // this attempt and connect with the latest token in socket.auth.
          // Not while connecting already: every start announces the login
          // twice, and the second (onToken) connects before this wait ends.
          // Another connect() then sends the CONNECT again, and when it comes
          // after the first was accepted, Socket.IO closes the connection: a
          // second of "Connection lost" as the game opens (24 Dec 2026).
          if (
            !replacedAccount &&
            authConnectionAttempt === attempt &&
            !socket.active
          )
            socket.connect();
        })
        .catch(() => {
          /* The startup panel owns the retry action. */
        });
    },
    onToken: (token) => {
      // Keep the live connection's login fresh (tokens expire hourly) and use
      // the new token if the socket ever has to reconnect.
      socket.auth = socketAuth(token);
      if (socket.connected) socket.emit("token", { token });
      // A connection the server refused or closed (an hour-old token on a
      // phone waking up) never retries by itself: without this, a player sat
      // in the game offline to their friends until they reloaded.
      // Not while closed for the background: coming back reconnects.
      else if (!replacedAccount && !socket.active && !backgroundExit.away)
        socket.connect();
    },
    saleSeen: refreshLobby,
    onChange: () => {
      loadMastery();
      // System mail: loaded once per signed-in account (mail-wiring.ts).
      refreshMail();
      // The NEW marks, likewise (new-marks-wiring.ts).
      syncNewItems();
      // The Story chapters they finished, likewise (story-finished-wiring.ts).
      void refreshFinishedChapters();
      rosterScreen?.refresh();
      // The account's level arrived: the iPhone app offer may be due (from level 2).
      iphoneAppOffer.sync();
      // Re-render only when something the menu shows actually changed.
      const shown = JSON.stringify([
        accountsUI?.account ?? null,
        !!accountsUI?.session,
        accountsUI?.checked,
        accountsUI?.raidLook ?? null,
        accountsUI?.raidClears ?? null,
        accountsUI?.economy?.looks ?? null,
        accountsUI?.economy?.journey ?? null,
        accountsUI ? (lobbySpire()?.key ?? null) : null,
        // The pet that stands with your fighter (Take along in the Shop).
        accountsUI?.companion ?? null,
        // Whether the front door still waits on the Terms.
        termsStageNow(),
      ]);
      // Your den, and the one the server has (wearing/wardrobe.ts): only
      // the Lobby's stage and what your party is told follow them, so a den
      // tapped in the picker changes those in place. The whole menu drawn
      // again for it was most of the wait between the tap and the den
      // (owner, 9 Dec: switching dens had a delay).
      const dens = JSON.stringify([
        accountsUI?.dens ?? null,
        accountsUI?.wardrobe.dens.saved?.den ?? null,
      ]);
      const denChanged = dens !== densShown;
      densShown = dens;
      // An open den sheet shows your new dens, level and coins.
      refreshDenPicker(denHooks);
      if (shown === accountShown) {
        if (denChanged && (!state || state.phase === "lobby")) renderMenu();
        return;
      }
      accountShown = shown;
      if (!state || state.phase === "lobby") {
        setScreen("");
        renderMenu();
      } else renderBattle();
    },
  };
}
