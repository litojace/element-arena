import {
  partyStateSchema,
  shownRank,
  type PartyState,
} from "../../../../packages/shared/src/accounts";
import {
  connected,
  myId,
  selected,
  setMenuOpen,
  setScreen,
  setState,
  setWatching,
  state,
  watching,
} from "../app/app-state";
import { t } from "../i18n";
import { iconLabel } from "../menu-icons";
import { partySheetMarkup } from "../party-sheet";
import { partyInviteRow } from "../screens/friends-view";
import { myRating } from "../results/match-results";
import { serverNow } from "../server-clock";
import { askConfirm } from "../ui/hub-panel";
import type { PartyDeps as Deps } from "../main";

/*
 * Your party (docs/code-health-plan.md, step C7): the party as the server
 * last sent it, room invites, following the leader into their room, the
 * leader's Kick and Lead, asking to join and accepting, the Party and
 * Invite a friend sheets, the ready check, keeping the party in step with
 * your fighter (syncParty), and watching a room (watchRoom, stopWatching).
 * Moved out of main.ts as it was. What it uses of main.ts is handed over
 * once by main.ts (bindParty), under the names it always used; accountsUI,
 * which main.ts makes later, is read through a getter. bindParty also
 * registers the one "party" listener, as main.ts did where this code was.
 */

// main.ts's part, bound once by bindParty.
let socket!: Deps["socket"],
  $!: Deps["$"],
  escape!: Deps["escape"],
  roomInvites!: Deps["roomInvites"],
  toast!: Deps["toast"],
  request!: Deps["request"],
  joinByCode!: Deps["joinByCode"],
  syncHub!: Deps["syncHub"],
  showPartyScene!: Deps["showPartyScene"],
  renderMenu!: Deps["renderMenu"],
  leave!: Deps["leave"],
  dialog!: Deps["dialog"],
  accountsUI!: Deps["accountsUI"];
export function bindParty(deps: Deps) {
  ({
    socket,
    $,
    escape,
    roomInvites,
    toast,
    request,
    joinByCode,
    syncHub,
    showPartyScene,
    renderMenu,
    leave,
    dialog,
    accountsUI,
  } = deps);
  socket.on("party", onPartyEvent);
}

/** Your party on the Lobby (hub redesign phase 2b), or null. */
// Live binding: written only here (party.ts); main.ts reads it live.
export let party: PartyState = null;
let partyRoomSent = "";
/**
 * Room invitations you sent (friend → until when). Party invitations come
 * from the server's party state; both make every Invite button for that
 * friend say Invited until they answer or it lapses (90 s, the server's).
 */
export const roomInvitesSent = new Map<string, number>();
const INVITE_OPEN_MS = 90_000;
let invitesTimer: ReturnType<typeof setTimeout> | undefined;
export function invitedFriends(): ReadonlySet<string> {
  const now = Date.now(),
    server = serverNow();
  const ids = new Set<string>();
  for (const [id, until] of roomInvitesSent)
    if (until > now) ids.add(id);
    else roomInvitesSent.delete(id);
  const members = new Set(party?.members.map((m) => m.id) ?? []);
  for (const invite of party?.invites ?? [])
    if (invite.expiresAt > server && !members.has(invite.id))
      ids.add(invite.id);
  for (const id of members) ids.delete(id);
  return ids;
}
/** Redraw the Invite buttons now, and again when the next invite lapses. */
export function invitesChanged() {
  clearTimeout(invitesTimer);
  accountsUI()?.refreshInvites();
  syncPartyInviteDialog();
  const now = Date.now(),
    skew = now - serverNow();
  const next = Math.min(
    ...[...roomInvitesSent.values()],
    ...(party?.invites ?? []).map((i) => i.expiresAt + skew),
  );
  if (Number.isFinite(next) && next > now)
    invitesTimer = setTimeout(invitesChanged, next - now + 50);
}
export function noteInviteSent(id: string, room: boolean) {
  if (room) roomInvitesSent.set(id, Date.now() + INVITE_OPEN_MS);
  invitesChanged();
}
/** A reply to an invite: sent, or already on its way (also Invited). */
export const inviteStands = (reply: { ok?: boolean; error?: string }) =>
  !!reply.ok || /already sent/i.test(reply.error ?? "");
/**
 * Your party's room: the code you stepped out of (Rejoin on the Lobby
 * brings you back; you aren't pulled in again) and the one this tab
 * already followed the leader into.
 */
// Live binding: written only here (party.ts), and through its setter;
// main.ts reads it live.
export let partyRoomLeft = "";
export const setPartyRoomLeft = (code: string) => (partyRoomLeft = code);
let partyRoomFollowed = "";
let partyFollowing = false;
/**
 * Follow your party's leader into their room, as in most team games: from
 * the Lobby straight away, and from another room between matches (never
 * during a fight). A room you left yourself waits for Rejoin.
 */
export async function followPartyRoom(
  room = party?.room ?? null,
  rejoin = false,
): Promise<void> {
  if (!room || !party || partyLeader() || watching || partyFollowing) return;
  if (myId && state?.code === room.code) {
    partyRoomFollowed = room.code;
    return;
  }
  if (
    !rejoin &&
    (room.code === partyRoomFollowed || room.code === partyRoomLeft)
  )
    return;
  if (!connected || !accountsUI()?.account) return;
  if (myId) {
    if (
      !state ||
      state.practice ||
      (state.phase !== "lobby" && state.phase !== "finished")
    )
      return;
  }
  partyRoomFollowed = room.code;
  partyFollowing = true;
  try {
    toast(t("hub.party.following"));
    if (myId) await leave(false);
    if (myId) return;
    if (await joinByCode(room.code)) partyRoomLeft = "";
  } finally {
    partyFollowing = false;
    syncHub();
  }
}
// Live binding: written only here (party.ts), and through its setter;
// main.ts reads it live.
export let partyCharacterSent = "";
export const setPartyCharacterSent = (id: string) => (partyCharacterSent = id);
/** Your saved look as the party last saw it (see syncParty). */
let partyLookSeen: string | undefined;
export const partyLeader = () =>
  !!party && party.leader === accountsUI()?.account?.id;
/** The leader removes a member (Kick on their seat), after asking in red. */
export async function kickFromParty(playerId: string) {
  const name =
    party?.members.find((m) => m.id === playerId)?.name ?? t("hub.party.they");
  const sure = await askConfirm({
    kicker: t("hub.party.kicker"),
    title: t("hub.seat.kick.title", { name }),
    lines: [
      [t("hub.seat.kick.seat"), t("hub.seat.kick.seatWhat")],
      [t("hub.seat.kick.back"), t("hub.seat.kick.backWhat")],
    ],
    confirm: t("hub.seat.kick.confirm"),
    confirmIcon: "block",
    danger: true,
  });
  if (!sure) return;
  const reply = await request("party-kick", { playerId });
  toast(
    reply.ok
      ? t("hub.party.kicked", { name })
      : (reply.error ?? t("hub.party.kickFailed")),
    reply.ok ? "ok" : "error",
  );
}
/** The leader hands the lead to a member (Lead on their seat). */
export async function promoteInParty(playerId: string) {
  const name =
    party?.members.find((m) => m.id === playerId)?.name ?? t("hub.party.they");
  const reply = await request("party-promote", { playerId });
  toast(
    reply.ok
      ? t("hub.party.promoted", { name })
      : (reply.error ?? t("hub.party.promoteFailed")),
    reply.ok ? "ok" : "error",
  );
}
/**
 * Ask to join a friend's party (Friends: Ask to join). The friend answers;
 * an Accept brings you onto their Lobby stage (party-ask-accepted).
 */
export async function askToJoinParty(playerId: string) {
  if (!accountsUI().ensurePlayer())
    return { ok: false, error: t("hub.party.logIn") };
  if (myId) return { ok: false, error: t("hub.party.leaveRoom") };
  const reply = await request("party-ask", { playerId, character: selected });
  if (reply.ok) partyCharacterSent = selected;
  // An open party: you're in it already (the party state follows).
  if (reply.joined && !watching) showPartyScene();
  return reply;
}
export async function acceptParty(code: string) {
  if (!accountsUI().ensurePlayer()) return false;
  if (myId) {
    toast(t("hub.toast.leaveRoomFirst"), "warn");
    return false;
  }
  const reply = await request("party-accept", { code, character: selected });
  if (!reply.ok) {
    toast(reply.error ?? t("hub.party.closed"), "error");
    return false;
  }
  partyCharacterSent = selected;
  showPartyScene();
  return true;
}
/** What a friend's button says in Invite a friend: one per state. */
function partyInviteButton(id: string) {
  if (party?.members.some((m) => m.id === id))
    return { label: iconLabel("check", t("hub.party.inParty")), off: true };
  if (invitedFriends().has(id))
    return { label: iconLabel("check", t("hub.party.invited")), off: true };
  return { label: iconLabel("add-friend", t("hub.seat.invite")), off: false };
}
/** Keep an open Invite a friend in step with the party and its invites. */
function syncPartyInviteDialog() {
  document
    .querySelectorAll<HTMLButtonElement>(
      "#party-invite-list [data-party-invite]",
    )
    .forEach((button) => {
      if (button.dataset.busy) return;
      const state = partyInviteButton(button.dataset.partyInvite!);
      if (button.innerHTML !== state.label) button.innerHTML = state.label;
      button.disabled = state.off;
    });
}
/**
 * The Party sheet (a tap on the party bar): members and their ready ticks,
 * who can join (the leader picks), Invite and the ready check.
 */
export function showPartySheet() {
  const me = accountsUI().account?.id;
  if (!party || (party.members.length < 2 && !party.listing) || !me) return;
  partySheetShown = partySheetMarkup(party, me);
  dialog(partySheetShown);
  wirePartySheet();
}
/** The open Party sheet's markup (its heading moves to the dialog's bar). */
let partySheetShown = "";
/** Redraw an open Party sheet when the party changes (or close it). */
function syncPartySheet() {
  // A closed dialog keeps its last screen in the page: only an open sheet.
  if (
    !$<HTMLDialogElement>("dialog").open ||
    !document.getElementById("party-sheet")
  )
    return;
  const me = accountsUI().account?.id;
  if (!party || (party.members.length < 2 && !party.listing) || !me) {
    $<HTMLDialogElement>("dialog").close();
    return;
  }
  const next = partySheetMarkup(party, me);
  if (next === partySheetShown) return;
  partySheetShown = next;
  dialog(next);
  wirePartySheet();
}
function wirePartySheet() {
  const sheet = document.getElementById("party-sheet");
  if (!sheet) return;
  sheet.onclick = async (event) => {
    const pressed = (event.target as Element).closest<HTMLButtonElement>(
      "button",
    );
    if (!pressed || pressed.disabled) return;
    const privacy = pressed.dataset.uiPartyPrivacy;
    if (privacy) {
      if (privacy === (party?.privacy ?? "ask")) return;
      const reply = await request("party-privacy", { privacy });
      if (!reply.ok)
        toast(reply.error ?? t("hub.party.privacyFailed"), "error");
      return;
    }
    const act = pressed.dataset.partySheet;
    if (act === "invite") void showPartyInvite();
    else if (act === "unlist") {
      pressed.disabled = true;
      const reply = await request("party-unlist");
      if (!reply.ok) {
        toast(reply.error ?? t("hub.toast.tryAgain"), "error");
        pressed.disabled = false;
      }
    } else if (act === "ready-check") {
      pressed.disabled = true;
      const reply = await request("party-ready-check");
      if (!reply.ok) {
        toast(reply.error ?? t("hub.party.checkFailed"), "error");
        pressed.disabled = false;
      }
    }
  };
}
/** The ready check as this tab last saw it: its prompt and its result. */
let readySeen: { until: number; done: boolean } | undefined;
/**
 * Follow the party's ready check: a member who hasn't answered gets the
 * prompt; the leader hears how it ended.
 */
function syncReadyCheck() {
  const me = accountsUI().account?.id;
  const check = party?.check;
  if (!party || !check || !me) {
    roomInvites.withdrawReady();
    readySeen = undefined;
    return;
  }
  const leader = party.members.find((m) => m.id === party!.leader);
  if (!check.done && !(me in check.answers))
    roomInvites.receiveReady({
      name: leader?.name ?? t("hub.party.yourLeader"),
      expiresAt: check.until + (Date.now() - serverNow()),
    });
  else roomInvites.withdrawReady();
  const ended = check.done && readySeen?.done === false;
  readySeen = { until: check.until, done: check.done };
  if (!ended || party.leader !== me) return;
  const notReady = party.members.filter((m) => check.answers[m.id] !== true);
  toast(
    notReady.length
      ? t("hub.party.notReady", {
          names: notReady.map((m) => m.name).join(", "),
        })
      : t("hub.party.allReady"),
    notReady.length ? "warn" : "ok",
  );
}
/** Invite a friend into your party: online friends, one tap each. */
export async function showPartyInvite() {
  if (!accountsUI().ensurePlayer()) return;
  // Anyone in the party may invite (most team games let them).
  const lead =
    party && !partyLeader()
      ? party.members.find((m) => m.id === party!.leader)?.name
      : undefined;
  dialog(
    `<div class="party-invite" data-dialog-size="s"><span class="eyebrow">${t("hub.party.kicker")}</span><h2>${t("hub.party.invite.title")}</h2><p class="muted">${lead ? t("hub.party.invite.member", { name: escape(lead) }) : t("hub.party.invite.leader")}</p><div id="party-invite-list"><p class="muted">${t("hub.party.invite.loading")}</p></div></div>`,
  );
  try {
    const list = await accountsUI().nearbyFriends();
    const members = new Set(party?.members.map((m) => m.id) ?? []);
    // Your party first, then friends online.
    const online = list.friends
      .filter((f) => f.online || members.has(f.id))
      .sort((a, b) => Number(members.has(b.id)) - Number(members.has(a.id)));
    const box = document.getElementById("party-invite-list");
    if (!box) return;
    box.innerHTML = online.length
      ? `<ul class="party-invite-list">${online
          .map((f) => {
            const state = partyInviteButton(f.id);
            return partyInviteRow(f, {
              inParty: members.has(f.id),
              label: state.label,
              off: state.off,
            });
          })
          .join("")}</ul>`
      : `<p class="muted">${t("hub.party.invite.none")}</p><p><button type="button" class="secondary" id="party-open-friends">${iconLabel("friends", t("hub.party.invite.openFriends"))}</button></p>`;
    document
      .getElementById("party-open-friends")
      ?.addEventListener("click", () => void accountsUI().showFriends());
    box.querySelectorAll<HTMLButtonElement>("[data-party-invite]").forEach(
      (button) =>
        (button.onclick = async () => {
          const id = button.dataset.partyInvite!;
          button.disabled = true;
          button.dataset.busy = "1";
          const reply = await request("party-invite", {
            playerId: id,
            character: selected,
          });
          delete button.dataset.busy;
          if (reply.ok) partyCharacterSent = selected;
          if (inviteStands(reply)) noteInviteSent(id, false);
          if (!reply.ok)
            toast(reply.error ?? t("hub.toast.inviteFailed"), "error");
          if (inviteStands(reply) && !invitedFriends().has(id)) {
            // The party's own list arrives a moment later.
            button.innerHTML = iconLabel("check", t("hub.party.invited"));
            button.disabled = true;
          } else syncPartyInviteDialog();
        }),
    );
  } catch {
    const box = document.getElementById("party-invite-list");
    if (box)
      box.innerHTML = `<p class="muted">${t("hub.party.invite.failed")}</p>`;
  }
}
/** Keep the party in step: your fighter, and your room when you lead. */
export function syncParty() {
  if (!party || party.members.length < 2) {
    partyLookSeen = undefined;
    return;
  }
  void followPartyRoom();
  if (!myId && partyCharacterSent !== selected) {
    partyCharacterSent = selected;
    socket.emit("party-character", { character: selected });
  }
  // You saved a new look (Wardrobe, Shop) or reached a new rank: the server reads it again from
  // your account, so your friends see it on their Lobby. The server loads it
  // anyway when you join, so the first look is only remembered.
  // What the server has, not a choice still on its way there
  // (wearing/wardrobe.ts): it reads your look from your account.
  const { economy, look: worn, dens } = accountsUI().wardrobe;
  const look = JSON.stringify([
    economy.saved?.looks ?? null,
    worn.saved ?? null,
    dens.saved?.den ?? null,
    shownRank(myRating) ?? null,
  ]);
  if (partyLookSeen !== undefined && partyLookSeen !== look)
    socket.emit("party-look");
  partyLookSeen = look;
  if (
    myId &&
    partyLeader() &&
    state?.phase === "lobby" &&
    !state.practice &&
    state.code &&
    state.code !== partyRoomSent
  ) {
    partyRoomSent = state.code;
    void request("party-room");
  }
}
export async function watchRoom(raw: string) {
  if (!accountsUI().ensurePlayer()) return false;
  const code = raw.trim().toUpperCase();
  const reply = await request("watch", { code });
  if (!reply.ok) {
    toast(reply.error ?? t("hub.watch.failed"), "error");
    return false;
  }
  setWatching(code);
  setScreen("");
  toast(t("hub.watch.started", { code }));
  return true;
}
export async function stopWatching(notice?: string) {
  if (watching) await request("unwatch");
  setWatching("");
  setState(undefined);
  setScreen("");
  document.body.classList.remove("spectating");
  renderMenu();
  $<HTMLDialogElement>("dialog").close();
  setMenuOpen(false);
  if (notice) toast(notice);
}
// The server's word on your party (registered by bindParty).
const onPartyEvent = (data: unknown) => {
  const parsed = partyStateSchema.safeParse(data);
  if (!parsed.success) return;
  const was = party?.members.length ?? 0;
  const before = new Set(party?.members.map((m) => m.id) ?? []);
  party = parsed.data;
  if (!party) {
    partyRoomSent = partyRoomLeft = partyRoomFollowed = "";
  } else {
    // A friend who joined isn't "invited" any more.
    for (const m of party.members) roomInvitesSent.delete(m.id);
    // The leader opened a new room: you are no longer out of the last one.
    if (party.room?.code !== partyRoomLeft && party.room) partyRoomLeft = "";
    // The lead passed to you (the leader left): your room is the party's.
    if (partyLeader()) partyRoomSent = "";
  }
  const joined = party?.members.find((m) => !before.has(m.id));
  if (party && joined && was > 0 && joined.id !== accountsUI().account?.id)
    toast(t("hub.party.joined", { name: joined.name }));
  syncHub();
  accountsUI().refreshRaids();
  invitesChanged();
  syncPartySheet();
  syncReadyCheck();
};
