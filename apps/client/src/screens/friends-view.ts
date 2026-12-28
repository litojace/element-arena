/**
 * Friends (UI remodel step 6, docs/ui-remodel/PLAN.md): a sheet beside the
 * Lobby, so your fighter and PLAY stay in view. Markup and rules only (no
 * DOM); screens/friends.ts wires it up.
 *
 * Tabs Friends · Requests · Recent. Requests waiting for you sit on top of
 * the Friends tab with Decline / Accept. Online friends come first, each with
 * a status dot and one action (Invite to your party, Join their room, or
 * Watch their match); offline friends say when they were last online, on the
 * server's clock. Your friend code with Copy and Share closes the list.
 * Recent lists the players of your latest matches (a read-only server
 * endpoint). The server owns every list; the sheet only shows them.
 */
import {
  CHARACTERS,
  normalizeCharacterId,
  type CharacterId,
} from "../../../../packages/shared/src/index";
import type {
  Friend,
  FriendList,
  RecentPlayer,
} from "../../../../packages/shared/src/accounts";
import type { RaidLoadout } from "../../../../packages/shared/src/raid";
import { identityPortrait } from "../portraits";
import { photoIdOf } from "../../../../packages/shared/src/avatars";
import { serverNow } from "../server-clock";
import {
  button,
  emptyState,
  esc,
  iconButton,
  panelHead,
  tabs,
  type Presence,
} from "../ui/components";
import { locale, t } from "../i18n";

export type FriendsTab = "friends" | "requests" | "recent";
/** A private room you are in: inviting sends its invite instead. */
export interface FriendsRoom {
  code?: string;
  canCreate: boolean;
  canInvite?: boolean;
}
export interface FriendsParty {
  /** People in your Lobby party, you included (1 when alone). */
  size: number;
  ids: readonly string[];
  /** You lead it (or have none). */
  leader: boolean;
}
export const PARTY_MAX = 4;
export interface FriendsData {
  list: FriendList | null;
  problem?: string;
  /** null until the Recent tab has loaded. */
  recent: RecentPlayer[] | null;
  recentProblem?: string;
  party: FriendsParty;
  /** Set while you are in a private room (the sheet opens there). */
  room?: FriendsRoom;
  /** The players you blocked (migration 110); shown under Recent. */
  blocked?: readonly { id: string; name: string }[];
  /** Friends can be messaged in the chat (its Friends tab). */
  canMessage?: boolean;
  /** A friend's player card can be opened (not from a private room). */
  canCard?: boolean;
  /** Friends with an invitation from you still open (from any screen). */
  invited?: ReadonlySet<string>;
}
export interface FriendsView {
  tab: FriendsTab;
  pins: ReadonlySet<string>;
  /** Rows with a request on its way: their buttons wait. */
  busy: ReadonlySet<string>;
  /** Friends invited a moment ago (to this party or room). */
  invited: ReadonlySet<string>;
  /** The row whose options (Pin, Remove) are open. */
  menu: string | null;
  /** The friend whose removal waits for a second tap. */
  removing: string | null;
  /** The add-by-code row is open. */
  adding: boolean;
  /** The last answer ("Friend request sent." or the server's reason). */
  status: string;
}
export const friendsView = (pins: ReadonlySet<string> = new Set()) =>
  ({
    tab: "friends",
    pins,
    busy: new Set<string>(),
    invited: new Set<string>(),
    menu: null,
    removing: null,
    adding: false,
    status: "",
  }) as FriendsView;

/* ------------------------------------------------------------- rules */

function seenDate(value: Friend["lastOnline"]) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date : null;
}
/**
 * How long ago, in the steps the Friends sheet counts in: "online …" for a
 * friend (`seen`), or on its own for a recent player ("5 h ago").
 */
function ago(date: Date, now: number, seen: boolean) {
  const age = Math.max(0, now - date.getTime());
  if (age < 60_000)
    return t(seen ? "players.friends.seen.now" : "players.friends.ago.now");
  if (age < 3_600_000)
    return t(seen ? "players.friends.seen.min" : "players.friends.ago.min", {
      n: Math.floor(age / 60_000),
    });
  if (age < 86_400_000)
    return t(seen ? "players.friends.seen.h" : "players.friends.ago.h", {
      n: Math.floor(age / 3_600_000),
    });
  if (age < 2 * 86_400_000)
    return t(
      seen ? "players.friends.seen.yesterday" : "players.friends.ago.yesterday",
    );
  if (age < 30 * 86_400_000)
    return t(seen ? "players.friends.seen.d" : "players.friends.ago.d", {
      n: Math.floor(age / 86_400_000),
    });
  const day = new Intl.DateTimeFormat(locale(), {
    month: "short",
    day: "numeric",
    ...(date.getUTCFullYear() !== new Date(now).getUTCFullYear()
      ? { year: "numeric" as const }
      : {}),
  }).format(date);
  return seen ? t("players.friends.seen.date", { date: day }) : day;
}
/** "Online 2 h ago", measured on the server's clock. */
export function seenAgo(value: Friend["lastOnline"], now = serverNow()) {
  const date = seenDate(value);
  return date ? ago(date, now, true) : t("players.friends.offline");
}
/** What a friend is doing; offline: when they were last online. */
export function friendStatus(f: Friend, now = serverNow()) {
  if (!f.online) return seenAgo(f.lastOnline, now);
  const fighter: CharacterId | undefined = normalizeCharacterId(f.fighter);
  switch (f.activity) {
    case "match":
      return fighter
        ? t("players.friends.status.matchAs", {
            fighter: CHARACTERS[fighter].name,
          })
        : t("players.friends.status.match");
    case "lobby":
      return f.joinable
        ? t("players.friends.status.roomOpen")
        : t("players.friends.status.room");
    case "practice":
      return t("players.friends.status.practice");
    case "town":
      return t("players.friends.status.plaza");
    default:
      return f.partySize
        ? t(
            f.partyOpen
              ? "players.friends.status.partyOpen"
              : "players.friends.status.party",
            { n: f.partySize, max: PARTY_MAX },
          )
        : t("players.friends.status.lobby");
  }
}
/** The status dot's colour. */
export const presenceOf = (f: Pick<Friend, "online" | "activity">): Presence =>
  !f.online
    ? "away"
    : f.activity === "match" || f.activity === "practice"
      ? "busy"
      : f.activity === "town"
        ? "plaza"
        : "online";
export const canJoinFriend = (f: Friend) =>
  !!(f.online && f.room && f.joinable && f.activity !== "match");
export const canWatchFriend = (f: Friend) =>
  !!(f.online && f.room && f.activity === "match");
/** Into the private room you are in. */
export const canInviteFriend = (f: Friend, room?: FriendsRoom) =>
  !!(
    room?.code &&
    room.canInvite &&
    f.online &&
    !f.room &&
    f.activity !== "match" &&
    f.activity !== "practice"
  );
/** Into your Lobby party (anyone in it may invite): it has room, they are free. */
export const canInviteToParty = (f: Friend, party: FriendsParty) =>
  !!(
    party.size < PARTY_MAX &&
    f.online &&
    !f.room &&
    f.activity !== "match" &&
    f.activity !== "practice" &&
    !party.ids.includes(f.id)
  );
/**
 * Into a friend's Lobby party ("Ask to join", as in most team games): you
 * have no party of your own yet, theirs has room, and they are free.
 */
export const canAskToJoin = (f: Friend, party: FriendsParty) =>
  !!(
    party.size <= 1 &&
    f.online &&
    f.partySize &&
    f.partySize < PARTY_MAX &&
    !f.room &&
    f.activity !== "match" &&
    f.activity !== "practice" &&
    !party.ids.includes(f.id)
  );
export type FriendAction =
  "invite-room" | "invite" | "ask" | "join" | "watch" | "party" | "in-room";
/** A friend's one action, the most useful first. */
export function friendAction(f: Friend, d: FriendsData): FriendAction | null {
  if (d.room) {
    if (d.room.code && f.online && f.room === d.room.code) return "in-room";
    return canInviteFriend(f, d.room) ? "invite-room" : null;
  }
  if (d.party.ids.includes(f.id)) return "party";
  if (canJoinFriend(f)) return "join";
  if (canWatchFriend(f)) return "watch";
  if (canAskToJoin(f, d.party)) return "ask";
  if (canInviteToParty(f, d.party)) return "invite";
  return null;
}
/** Online first, then pinned, then by name; offline by who was on last. */
export function sortFriends(
  list: readonly Friend[],
  pins: ReadonlySet<string>,
) {
  const seen = (f: Friend) => seenDate(f.lastOnline)?.getTime() ?? 0;
  return [...list].sort(
    (a, b) =>
      Number(!!b.online) - Number(!!a.online) ||
      Number(pins.has(b.id)) - Number(pins.has(a.id)) ||
      (a.online ? 0 : seen(b) - seen(a)) ||
      a.name.localeCompare(b.name) ||
      a.id.localeCompare(b.id),
  );
}
/** "A1B2 C3D4": the code in two groups, easier to read out. */
export const spacedCode = (raw: string) => {
  const code = raw.toUpperCase();
  return code.length === 8 ? `${code.slice(0, 4)} ${code.slice(4)}` : code;
};

/* ------------------------------------------------------------- pieces */

const fighterOf = (id?: string | null) => normalizeCharacterId(id);
/** A portrait in the look and frame the friend wears, with a status dot. */
function portrait(
  p: Pick<
    Friend,
    | "id"
    | "name"
    | "fighter"
    | "frame"
    | "look"
    | "championLooks"
    | "raidClears"
    | "avatar"
  >,
  status?: Presence,
) {
  const fighter = fighterOf(p.fighter);
  // A friend as themselves: their avatar in their frame (docs/hidden-picks.md,
  // "Avatars"), not the fighter they last played.
  const art = identityPortrait({
    avatar: p.avatar,
    raidLook: (p.look ?? { frame: p.frame }) as RaidLoadout,
    raidClears: p.raidClears,
  });
  return `<span class="fr-avatar"${fighter ? ` style="--el:var(--el-${CHARACTERS[fighter].element.toLowerCase()})"` : ""} aria-hidden="true">${art}${status ? `<i class="ui-status" style="--st:var(--st-${status})"></i>` : ""}</span>`;
}
function rowShell(o: {
  id: string;
  cls?: string;
  lead: string;
  name: string;
  sub: string;
  subHtml?: string;
  acts: string;
  extra?: string;
}) {
  return `<li class="fr-row${o.cls ? ` ${o.cls}` : ""}" data-friend-row="${esc(o.id)}"><div class="ui-row">${o.lead}<span class="ui-row-main"><b title="${esc(o.name)}">${esc(o.name)}</b><small>${o.subHtml ?? esc(o.sub)}</small></span><span class="ui-row-acts">${o.acts}</span></div>${o.extra ?? ""}</li>`;
}
const waiting = (view: FriendsView, id: string) => view.busy.has(id);

/**
 * A friend in the Lobby's Invite a friend (showPartyInvite in main.ts): the
 * Friends list's own row (their portrait and frame, the presence dot, what
 * they are doing) with one Invite button, so the two lists read as one.
 * `label` is the button's inner markup; main.ts changes it in place.
 */
export function partyInviteRow(
  f: Friend,
  o: { inParty: boolean; label: string; off: boolean },
) {
  return `<li class="ui-row">${portrait(f, presenceOf(f))}<span class="ui-row-main"><b title="${esc(f.name)}">${esc(f.name)}</b><small>${esc(o.inParty ? t("players.friends.inYourParty") : friendStatus(f))}</small></span><span class="ui-row-acts"><button type="button" class="ui-btn is-s is-primary" data-party-invite="${esc(f.id)}"${o.off ? " disabled" : ""}>${o.label}</button></span></li>`;
}

function requestRow(
  r: { id: string; name: string },
  incoming: boolean,
  view: FriendsView,
) {
  const busy = waiting(view, r.id);
  const acts = incoming
    ? button(t("players.friends.decline"), {
        icon: "cancel",
        size: "s",
        disabled: busy,
        attrs: {
          "data-friend-decline": r.id,
          "aria-label": t("players.friends.declineWho", { name: r.name }),
        },
      }) +
      button(t("players.friends.accept"), {
        icon: "check",
        size: "s",
        kind: "ok",
        disabled: busy,
        attrs: {
          "data-friend-accept": r.id,
          "aria-label": t("players.friends.acceptWho", { name: r.name }),
        },
      })
    : button(t("players.cancel"), {
        icon: "cancel",
        size: "s",
        disabled: busy,
        attrs: {
          "data-friend-cancel": r.id,
          "aria-label": t("players.friends.cancelWho", { name: r.name }),
        },
      });
  return rowShell({
    id: r.id,
    cls: incoming ? "is-request" : "is-sent",
    lead: portrait({ id: r.id, name: r.name }),
    name: r.name,
    sub: incoming
      ? t("players.friends.wantsYou")
      : t("players.friends.requestSent"),
    acts,
  });
}

function actionButton(a: FriendAction | null, f: Friend, view: FriendsView) {
  const busy = waiting(view, f.id);
  const invited = view.invited.has(f.id);
  switch (a) {
    case "invite":
    case "invite-room":
      return button(
        invited ? t("players.friends.invited") : t("players.friends.invite"),
        {
          size: "s",
          kind: invited ? "default" : "primary",
          icon: invited ? "check" : "add-friend",
          disabled: busy || invited,
          attrs: {
            [a === "invite" ? "data-friend-invite" : "data-friend-room-invite"]:
              f.id,
            "aria-label": t(
              a === "invite"
                ? invited
                  ? "players.friends.invitedParty"
                  : "players.friends.inviteParty"
                : invited
                  ? "players.friends.invitedRoom"
                  : "players.friends.inviteRoom",
              { name: f.name },
            ),
          },
        },
      );
    case "ask":
      // "Join" (it asks: the friend answers), as Join Party in most team
      // games; the row's status says it is a party, and every row's
      // button shares one width, which "Ask to join" overflows.
      return button(
        invited ? t("players.friends.asked") : t("players.friends.join"),
        {
          size: "s",
          kind: invited ? "default" : "primary",
          icon: invited ? "check" : "enter",
          disabled: busy || invited,
          attrs: {
            "data-friend-ask": f.id,
            "aria-label": t(
              invited
                ? "players.friends.askedParty"
                : "players.friends.askParty",
              { name: f.name },
            ),
          },
        },
      );
    case "join":
      return button(t("players.friends.join"), {
        size: "s",
        kind: "primary",
        icon: "enter",
        disabled: busy,
        attrs: {
          "data-friend-join": f.room!,
          "aria-label": t("players.friends.joinRoom", { name: f.name }),
        },
      });
    case "watch":
      return button(t("players.friends.watch"), {
        size: "s",
        icon: "watch",
        disabled: busy,
        attrs: {
          "data-friend-watch": f.room!,
          "aria-label": t("players.friends.watchMatch", { name: f.name }),
        },
      });
    case "party":
      return `<span class="fr-in-party">${t("players.friends.inParty")}</span>`;
    case "in-room":
      return `<span class="fr-in-party">${t("players.friends.inYourRoom")}</span>`;
    default:
      return "";
  }
}

/** Block a player (it asks first); a quiet red button. */
const blockButton = (p: { id: string; name: string }, busy: boolean) =>
  button(t("players.friends.block"), {
    icon: "block",
    size: "s",
    kind: "danger",
    disabled: busy,
    attrs: {
      "data-friend-block": p.id,
      "data-friend-name": p.name,
      "aria-label": t("players.friends.blockWho", { name: p.name }),
    },
  });

function friendRow(f: Friend, d: FriendsData, view: FriendsView, now: number) {
  const pinned = view.pins.has(f.id);
  const open = view.menu === f.id;
  const removing = view.removing === f.id;
  const busy = waiting(view, f.id);
  const seen = f.online ? null : seenDate(f.lastOnline);
  const status = friendStatus(f, now);
  const action = f.online ? friendAction(f, d) : null;
  const subHtml = seen
    ? `<time datetime="${seen.toISOString()}">${esc(status)}</time>`
    : undefined;
  const more = iconButton(
    "more",
    t("players.friends.options", { name: f.name }),
    {
      class: "fr-more",
      "data-friend-menu": f.id,
      "aria-expanded": String(open),
      "aria-controls": `fr-opts-${f.id}`,
    },
  );
  // Always in the markup (hidden when closed), so opening it changes
  // attributes only and focus stays where it was.
  const opts = `<div class="fr-opts" id="fr-opts-${esc(f.id)}" role="group" aria-label="${t("players.friends.options", { name: esc(f.name) })}"${open ? "" : " hidden"}><span class="fr-opts-text">${removing ? t("players.friends.removeAsk", { name: esc(f.name) }) : pinned ? t("players.friends.pinned") : t("players.friends.pinNote")}</span>${
    removing
      ? button(t("players.friends.keep"), {
          icon: "check",
          size: "s",
          disabled: busy,
          attrs: { "data-friend-keep": f.id },
        }) +
        button(t("players.friends.remove"), {
          icon: "trash",
          size: "s",
          kind: "danger",
          disabled: busy,
          attrs: { "data-friend-remove-ok": f.id },
        })
      : (d.canCard
          ? button(t("players.card"), {
              size: "s",
              icon: "user",
              attrs: {
                "data-friend-card": f.id,
                "aria-label": t("players.friends.cardOf", { name: f.name }),
              },
            })
          : "") +
        (d.canMessage
          ? button(t("players.friends.message"), {
              size: "s",
              icon: "chat",
              attrs: {
                "data-friend-message": f.id,
                "data-friend-name": f.name,
                "aria-label": t("players.friends.messageWho", { name: f.name }),
              },
            })
          : "") +
        button(pinned ? t("players.friends.unpin") : t("players.friends.pin"), {
          size: "s",
          icon: "star",
          attrs: { "data-friend-pin": f.id, "aria-pressed": String(pinned) },
        }) +
        button(t("players.friends.remove"), {
          icon: "trash",
          size: "s",
          disabled: busy,
          attrs: { "data-friend-remove": f.id },
        }) +
        // Their own picture (seen by everyone): report it.
        (photoIdOf(f.avatar)
          ? button(t("players.friends.reportPicture"), {
              icon: "report",
              size: "s",
              disabled: busy,
              attrs: {
                "data-friend-report-photo": photoIdOf(f.avatar)!,
                "data-friend-name": f.name,
                "aria-label": t("players.friends.reportWho", { name: f.name }),
              },
            })
          : "") +
        blockButton(f, busy)
  }</div>`;
  return rowShell({
    id: f.id,
    cls: `${f.online ? "is-online" : "is-offline"}${action === "join" ? " is-joinable" : ""}${pinned ? " is-pinned" : ""}`,
    lead: portrait(f, presenceOf(f)),
    name: f.name,
    sub: status,
    subHtml,
    acts: actionButton(action, f, view) + more,
    extra: opts,
  });
}

function recentRow(p: RecentPlayer, view: FriendsView, now: number) {
  const busy = waiting(view, p.id);
  const played = seenDate(p.lastPlayed);
  const when = played ? ago(played, now, false) : t("players.friends.offline");
  const meet =
    p.together === p.matches
      ? // Short: the line has 130 px beside its two buttons on a phone, and
        // "5 h ago · Teammate · 1 match" was cut after "1".
        t("players.friends.teammate", { n: p.matches })
      : t("players.friends.record", { wins: p.wins, losses: p.losses });
  const act =
    p.relation === "friend"
      ? `<span class="fr-in-party">${t("players.friends.friend")}</span>`
      : p.relation === "sent"
        ? `<span class="fr-in-party">${t("players.friends.requested")}</span>`
        : p.relation === "received"
          ? button(t("players.friends.accept"), {
              icon: "check",
              size: "s",
              kind: "ok",
              disabled: busy,
              attrs: {
                "data-friend-accept": p.id,
                "aria-label": t("players.friends.acceptWho", { name: p.name }),
              },
            })
          : // One word, as Invite, Join and Watch are: "Add friend" took the
            // room the line beside it needs ("5 h ago · Teammate · 1 …").
            button(t("players.friends.add"), {
              icon: "add-friend",
              size: "s",
              disabled: busy,
              attrs: {
                "data-friend-add-id": p.id,
                "aria-label": t("players.friends.addWho", { name: p.name }),
              },
            });
  const dot: Presence | undefined =
    p.online === undefined ? undefined : p.online ? "online" : "away";
  return rowShell({
    id: p.id,
    cls: "is-recent",
    lead: portrait({ id: p.id, name: p.name, fighter: p.fighter }, dot),
    name: p.name,
    sub: `${when} · ${meet}`,
    acts: act + blockButton(p, busy),
  });
}

function blockedRow(p: { id: string; name: string }, view: FriendsView) {
  return rowShell({
    id: p.id,
    cls: "is-blocked",
    lead: portrait({ id: p.id, name: p.name }),
    name: p.name,
    sub: t("players.friends.blocked"),
    acts: button(t("players.friends.unblock"), {
      icon: "check",
      size: "s",
      disabled: waiting(view, p.id),
      attrs: {
        "data-friend-unblock": p.id,
        "aria-label": t("players.friends.unblockWho", { name: p.name }),
      },
    }),
  });
}

/** A list's heading. `online`: the friends online now (Poster reads it green). */
const kicker = (text: string, n: number, dim = false, online = false) =>
  `<li class="fr-kicker${dim ? " is-dim" : ""}${online ? " is-online" : ""}"><span class="ui-kicker">${esc(text)} · ${n}</span></li>`;

function friendsTab(d: FriendsData, view: FriendsView, now: number) {
  const list = d.list!;
  const requests = list.incoming.map((r) => requestRow(r, true, view)).join("");
  const sorted = sortFriends(list.friends, view.pins);
  const online = sorted.filter((f) => f.online);
  const offline = sorted.filter((f) => !f.online);
  if (!list.friends.length)
    return `${requests ? `<ul class="fr-list">${requests}</ul>` : ""}${emptyState(
      t("players.friends.empty"),
      t("players.friends.empty.note"),
      button(t("players.friends.addFriend"), {
        size: "s",
        icon: "add-friend",
        attrs: { "data-friend-add-open": true },
      }),
    )}`;
  return `<ul class="fr-list">${requests}${online.length ? kicker(t("players.friends.online"), online.length, false, true) : ""}${online.map((f) => friendRow(f, d, view, now)).join("")}${offline.length ? kicker(t("players.friends.offline"), offline.length, true) : ""}${offline.map((f) => friendRow(f, d, view, now)).join("")}</ul>`;
}
function requestsTab(d: FriendsData, view: FriendsView) {
  const list = d.list!;
  if (!list.incoming.length && !list.outgoing.length)
    return emptyState(
      t("players.friends.noRequests"),
      t("players.friends.noRequests.note"),
      button(t("players.friends.addFriend"), {
        size: "s",
        icon: "add-friend",
        attrs: { "data-friend-add-open": true },
      }),
    );
  return `<ul class="fr-list">${list.incoming.length ? kicker(t("players.friends.forYou"), list.incoming.length) + list.incoming.map((r) => requestRow(r, true, view)).join("") : ""}${list.outgoing.length ? kicker(t("players.friends.sent"), list.outgoing.length, true) + list.outgoing.map((r) => requestRow(r, false, view)).join("") : ""}</ul>`;
}
function recentTab(d: FriendsData, view: FriendsView, now: number) {
  const blocked = d.blocked ?? [];
  const blockedList = blocked.length
    ? `<ul class="fr-list fr-blocked">${kicker(t("players.friends.blocked"), blocked.length, true)}${blocked.map((p) => blockedRow(p, view)).join("")}</ul>`
    : "";
  return (
    recentPlayers(d, view, now, new Set(blocked.map((b) => b.id))) + blockedList
  );
}
function recentPlayers(
  d: FriendsData,
  view: FriendsView,
  now: number,
  blocked: ReadonlySet<string>,
) {
  if (d.recent === null)
    return d.recentProblem
      ? emptyState(
          t("players.friends.recentProblem"),
          d.recentProblem,
          button(t("players.retry"), {
            icon: "again",
            size: "s",
            attrs: { "data-friend-recent-retry": true },
          }),
        )
      : emptyState(t("players.friends.recentLoading"), t("players.moment"));
  // Players you blocked are listed under Blocked instead.
  const recent = d.recent.filter((p) => !blocked.has(p.id));
  if (!recent.length)
    return emptyState(
      t("players.friends.recentEmpty"),
      t("players.friends.recentEmpty.note"),
    );
  return `<ul class="fr-list">${kicker(t("players.friends.last30"), recent.length)}${recent.map((p) => recentRow(p, view, now)).join("")}</ul>`;
}

/** The add-by-code row (the head's + opens it). */
function addRow(view: FriendsView) {
  return `<form class="fr-add" data-friend-add-form${view.adding ? "" : " hidden"}><label class="fr-add-label" for="fr-add-code">${t("players.friends.code")}</label><input id="fr-add-code" name="code" maxlength="9" required placeholder="${t("players.friends.code.placeholder")}" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="fr-add-hint"><button type="submit" class="ui-btn is-s is-primary"><span>${t("players.friends.send")}</span></button><small id="fr-add-hint" class="ui-note">${t("players.friends.code.hint")}</small></form>`;
}
function codeRow(code: string) {
  return `<div class="fr-code"><span class="fr-code-text"><small class="ui-note">${t("players.friends.yourCode")}</small><b class="ui-num" data-friend-code="${esc(code)}" data-label="${esc(t("players.friends.codeShort"))}">${esc(spacedCode(code))}</b></span>${button(t("players.friends.copy"), { size: "s", icon: "copy", attrs: { "data-friend-copy": true, "aria-label": t("players.friends.copyCode") } })}${button(t("players.friends.share"), { size: "s", icon: "share", attrs: { "data-friend-share": true, "aria-label": t("players.friends.shareCode") } })}</div>`;
}

export function friendsMarkup(
  view: FriendsView,
  d: FriendsData,
  now = serverNow(),
) {
  const list = d.list;
  const online = list?.friends.filter((f) => f.online).length ?? 0;
  const top = d.room
    ? t("players.friends.top.room", { n: online })
    : t("players.friends.top.party", {
        n: online,
        size: Math.max(1, d.party.size),
        max: PARTY_MAX,
      });
  const tools = iconButton("add-friend", t("players.friends.addByCode"), {
    class: "fr-add-toggle",
    "data-friend-add-open": true,
    "aria-expanded": String(view.adding),
  });
  const friends = t("players.friends");
  const requestsLabel = t("players.friends.tab.requests");
  const requestsAt = `data-ui-friends-tab="requests">${esc(requestsLabel)}`;
  const tabBar = tabs(
    [
      {
        id: "friends",
        label: friends,
        selected: view.tab === "friends",
        count: list?.friends.length ?? 0,
      },
      {
        id: "requests",
        label: requestsLabel,
        selected: view.tab === "requests",
      },
      {
        id: "recent",
        label: t("players.friends.tab.recent"),
        selected: view.tab === "recent",
      },
    ],
    friends,
    "friends-tab",
  ).replace(
    requestsAt,
    `${requestsAt}${list?.incoming.length ? `<i class="ui-badge fr-tab-badge" aria-label="${t("players.friends.waiting", { n: list.incoming.length })}">${list.incoming.length > 99 ? "99+" : list.incoming.length}</i>` : ""}`,
  );
  const body = !list
    ? d.problem
      ? emptyState(
          t("players.friends.problem"),
          d.problem,
          button(t("players.retry"), {
            icon: "again",
            size: "s",
            attrs: { "data-friend-retry": true },
          }),
        )
      : emptyState(t("players.friends.loading"), t("players.moment"))
    : view.tab === "requests"
      ? requestsTab(d, view)
      : view.tab === "recent"
        ? recentTab(d, view, now)
        : friendsTab(d, view, now);
  // Fixed parts (add row, list box, status, code) are always there, so a
  // patch keeps focus and scroll (ui/patch.ts rebuilds on a count change).
  return `<section class="ui-panel ui-sheet friends-sheet" role="dialog" aria-label="${friends}">${panelHead(friends, top, tools)}${tabBar}<div class="ui-panel-body fr-body">${addRow(view)}<div class="fr-scroll" data-friends-list>${body}</div><p class="ui-note fr-status" role="status">${esc(view.status)}</p>${codeRow(list?.code ?? "--------")}</div></section>`;
}
