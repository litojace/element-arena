import {
  CHARACTERS,
  giftFrom,
  type Fighter,
  type Reply,
} from "../../../../packages/shared/src/index";
import { isTeams, teamOf } from "./teams";
import {
  accountsUI,
  connected,
  myId,
  selected,
  setMenuOpen,
  setSettingsOpen,
  state,
  watching,
} from "../app/app-state";
import { t } from "../i18n";
import {
  party,
  partyLeader,
  setPartyCharacterSent,
  stopWatching,
  watchRoom,
} from "../party/party";
import { askConfirm } from "../ui/hub-panel";
import { RoomKind as ListedKind, openRooms } from "../rooms-browser";
import { setHubScene } from "../lobby/hub";
import { saveLobbyMode } from "../lobby-screen";
import { lobbyAction, lobbyPlay } from "../lobby/menu";
import type { RoomDeps as Deps } from "../main";

/*
 * Finding and joining a room (docs/code-health-plan.md, step D2): the
 * team-up note, joining by code, entering a room, the host's Kick, the
 * rooms list. Moved out of main.ts as it was; what it uses of main.ts is
 * handed over once (bindRoomsList).
 */

// main.ts's part, bound once by bindRoomsList.
let $!: Deps["$"],
  audio!: Deps["audio"],
  escape!: Deps["escape"],
  identity!: Deps["identity"],
  request!: Deps["request"],
  toast!: Deps["toast"];
export function bindRoomsList(deps: Deps) {
  ({ $, audio, escape, identity, request, toast } = deps);
}

/** 2v2: what you and your partner give each other when side by side. */
export function teamUpNote(me: Fighter) {
  if (!isTeams()) return "";
  const partner = state!.players.find(
    (p) => p.id !== me.id && teamOf(p) === teamOf(me),
  );
  if (!partner) return "";
  // Before the match: the fighter your partner has locked in or is looking at.
  const theirs =
    state?.phase === "lobby"
      ? partner.veiled
        ? undefined
        : partner.locked
          ? partner.character
          : partner.browse
      : partner.character;
  if (!theirs) return "";
  const gift = giftFrom(theirs);
  const giftMark = `<i title="${escape(gift.text)}">${escape(gift.name)}</i>`;
  const from = escape(CHARACTERS[theirs].name);
  return `<p class="teamup-note"><b>${t("match.teamup")}</b> ${me.id === myId ? t("match.teamup.you", { gift: giftMark, fighter: from }) : t("match.teamup.other", { name: escape(me.name), gift: giftMark, fighter: from })}</p>`;
}
/** Join a friend's room from the friends list. */
export async function joinByCode(code: string) {
  return (await enterRoom("join", { code })).ok;
}
/**
 * Into a room: one you join (a friend's, or one in Rooms with its password)
 * or one you open (Rooms' Create). `quiet`: Rooms shows the refusal itself.
 */
async function enterRoom(
  event: "join" | "create",
  data: Record<string, unknown>,
  quiet = false,
): Promise<Reply> {
  if (!accountsUI.ensurePlayer()) return { ok: false };
  if (myId) {
    toast(t("hub.toast.leaveRoomFirst"), "warn");
    return { ok: false };
  }
  if (!connected) {
    toast(t("hub.toast.waitServer"), "warn");
    return { ok: false };
  }
  if (watching) await stopWatching();
  audio.unlock();
  const reply = await request(
    event,
    { name: accountsUI.account?.displayName ?? "Player", ...data },
    quiet,
  );
  identity(reply);
  if (reply.ok) {
    // Show your Lobby fighter in the room; Lock in (or Ready) picks it.
    await request("browse", selected);
    $<HTMLDialogElement>("dialog").close();
    setMenuOpen(false);
    setSettingsOpen(false);
  }
  return reply;
}
/**
 * The host of a listed room removes a player: it can't be taken back (they
 * can't come back into this room), so it asks first, in red.
 */
export async function kickFromRoom(playerId: string) {
  const name = state?.players.find((p) => p.id === playerId)?.name ?? "";
  const sure = await askConfirm({
    kicker: t("hub.rooms.title"),
    title: t("hub.room.kick.title", { name }),
    lines: [[t("hub.room.kick.seat"), t("hub.room.kick.back")]],
    confirm: t("hub.room.kick.confirm"),
    confirmIcon: "block",
    danger: true,
  });
  if (sure) await request("room-kick", { playerId });
}
/**
 * Rooms (rooms-browser.ts, owner 5 Dec 2026): the rooms players opened for
 * anyone, from PLAY's Rooms tile.
 */
export function showRooms(start?: "party") {
  if (!accountsUI.ensurePlayer()) return;
  openRooms({
    start,
    list: async () => {
      if (!connected) return undefined;
      const reply = await request("rooms-list", {}, true);
      return reply.ok
        ? { rooms: reply.rooms ?? [], parties: reply.parties ?? [] }
        : undefined;
    },
    // Your party, open to everyone (docs/rooms.md): alone or its leader.
    party: () => ({
      canList: !party || partyLeader(),
      plan: party?.listing?.plan,
      size: party?.members.length ?? 0,
    }),
    listParty: async (plan) => {
      const reply = await request("party-list", { plan, character: selected });
      if (reply.ok) {
        setPartyCharacterSent(selected);
        toast(t("hub.rooms.partyListed"), "ok");
      }
      return reply;
    },
    joinParty: async (code) => {
      const reply = await request("party-join", { code, character: selected });
      if (reply.ok) {
        setPartyCharacterSent(selected);
        setHubScene("lobby");
      }
      return reply;
    },
    join: (code, password) =>
      enterRoom(
        "join",
        { code, ...(password !== undefined ? { password } : {}) },
        true,
      ),
    create: (kind: ListedKind, password) =>
      enterRoom(
        "create",
        {
          mode: kind === "roulette" ? "ffa" : kind,
          ...(kind === "roulette" ? { random: true } : {}),
          listed: true,
          ...(password ? { password } : {}),
        },
        true,
      ),
    watch: watchRoom,
    quickMatch: () => {
      saveLobbyMode("quick");
      void lobbyPlay("quick");
    },
    withCode: () => lobbyAction("more-play"),
  });
}
