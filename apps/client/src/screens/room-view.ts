/**
 * Rooms (UI remodel step 5, docs/ui-remodel/PLAN.md): the raid room and the
 * private PvP rooms (1v1, 2v2, free-for-all) in one frame, as the owner
 * approved on 4 Nov (images/mockups/room-*.webp). The seats sit in a column
 * on the left, where the stage stands on other screens; the roster is the
 * picker on the right (screens/roster.ts in its "lock" mode), with Lock in
 * and Ready bottom right. A room has no rail: you are in a server room, not
 * the Lobby; leaving is the picker's corner button.
 *
 * Markup and rules only (no DOM); main.ts gathers the room's data and wires
 * the clicks (data-room-*, data-team).
 */
import { hostCrown } from "../host-crown";
import { SOLO_NO_REVIVE, soloRevives } from "../raid-solo";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../../../packages/shared/src/raid";
import { raidPortraitImage } from "../raid-splash-art";
import { SPIRE_COLOR, spireTowerArt } from "../spire-art";
import { spireZoneName } from "../spire-words";
import {
  SPIRE_ZONES,
  spireZoneStart,
} from "../../../../packages/shared/src/spire";
import { menuIcon } from "../menu-icons";
import { button, elementTag, esc, tag } from "../ui/components";
import { t } from "../i18n";
import { bossSignature, bossName } from "../raid-words";

export type RoomMode = "raid" | "duel" | "teams" | "ffa";
export interface RoomSeat {
  id: string;
  name: string;
  character: CharacterId;
  /** The portrait (framedAvatar markup: frame and colours). */
  avatar: string;
  ready: boolean;
  connected: boolean;
  host: boolean;
  me: boolean;
  team?: 0 | 1;
  /** A raid's AI stand-in, a rank flair… (short, shown after the fighter). */
  flair?: string;
  /**
   * PvP: the seat's pick, as far as you may see it (docs/hidden-picks.md).
   * `hidden`: another side's (a "?"). Without `character`: nothing chosen
   * yet. `art` is the fighter's portrait.
   */
  pick?: {
    hidden?: boolean;
    locked: boolean;
    character?: CharacterId;
    art?: string;
  };
  /** Another player's own picture (its id): a tap reports it. */
  reportPhoto?: string;
}
export interface RoomData {
  mode: RoomMode;
  /** Watching someone else's room: no picker, no Ready. */
  watch: boolean;
  code: string;
  boss?: RaidBossId;
  /** A Spire climb (a raid room): its zone, and why it could not start, if it couldn't. */
  spire?: {
    problem?: string;
    zone?: number;
    /** The weekly challenge's own words. */
    challenge?: { kicker: string; name: string; line: string };
  };
  /** Round wins needed (PvP). */
  rounds: number;
  seats: RoomSeat[];
  /** You host the room (Shuffle). */
  host: boolean;
  /** This week's arcade: its rules are fixed. */
  arcade?: { name: string; text: string };
  /** Roulette: everyone gets a random fighter each round (nothing to pick). */
  random?: boolean;
  /** The 2v2 team-up line (markup built by main.ts), or "". */
  teamUp: string;
  watchers: string[];
  /** The ⋯ menu (settings, invite, leave) is open. */
  menu?: boolean;
  /** In Rooms' public list (rooms-browser.ts), and whether it is locked. */
  listed?: { locked: boolean };
  /** A custom room a player made: its matches don't move rank. */
  unranked?: boolean;
  /**
   * Bots take the empty seats once everyone is ready: a party's own 2v2,
   * or a Roulette room with friends that isn't "Just us".
   */
  botsFill?: boolean;
}

export { firstTo, TEAM_NAMES };
export const MODE_NAMES: Record<RoomMode, string> = {
  raid: t("hub.room.mode.raid"),
  duel: t("hub.mode.duel"),
  teams: t("hub.mode.teams"),
  ffa: t("hub.mode.ffa"),
};
const TEAM_NAMES = [t("hub.room.team.blue"), t("hub.room.team.red")] as const;
const JOIN_TEAM = [t("hub.room.join.blue"), t("hub.room.join.red")] as const;
const JOIN_TEAM_ARIA = [
  t("hub.room.join.blue.aria"),
  t("hub.room.join.red.aria"),
] as const;
const FIRST_TO: Record<number, string> = {
  1: t("hub.room.firstTo.1"),
  2: t("hub.room.firstTo.2"),
  3: t("hub.room.firstTo.3"),
  4: t("hub.room.firstTo.4"),
};
const firstTo = (n: number) => FIRST_TO[n] ?? t("hub.room.firstTo", { n });

/** How many seats a room has, and how many must be filled to start. */
export function roomSize(mode: RoomMode) {
  return mode === "duel"
    ? { seats: 2, needed: 2 }
    : mode === "ffa"
      ? { seats: 4, needed: 3 }
      : mode === "teams"
        ? { seats: 4, needed: 4 }
        : { seats: 4, needed: 1 };
}
/** The picker's kicker for this room ("Raid room · Grumblecrag"…). */
export function roomKicker(d: RoomData) {
  if (d.spire?.challenge)
    return `${d.spire.challenge.kicker} · ${d.spire.challenge.name}`;
  if (d.spire) {
    const zone = d.spire.zone ?? 1;
    return zone > 1
      ? t("hub.room.kicker.spireZone", { zone, floor: spireZoneStart(zone) })
      : t("hub.room.kicker.spire");
  }
  return d.mode === "raid" && d.boss
    ? t("hub.room.kicker.raid", { boss: bossName(d.boss) })
    : t("hub.room.kicker.private", {
        mode: MODE_NAMES[d.mode],
        rounds: firstTo(d.rounds),
      });
}
export const readyCount = (d: RoomData) =>
  d.seats.filter((s) => s.ready).length;

/* ------------------------------------------------------------ pieces */

/** PvP: the pick beside a seat: the fighter, or "?" for another side's. */
/** A small padlock (Locked: picked, not yet ready). */
const PADLOCK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
/**
 * A seat's state, one colour each, so it reads at a glance: Choosing
 * (plain), Locked (gold, a padlock), Ready (solid green, a tick).
 */
function seatState(s: RoomSeat) {
  if (!s.connected) return tag(t("hub.room.offline"));
  if (s.ready)
    return `<span class="ui-tag room-state is-ready">${menuIcon("check")}${t("hub.room.ready")}</span>`;
  if (s.pick?.locked)
    return `<span class="ui-tag room-state is-locked">${PADLOCK}${t("hub.room.locked")}</span>`;
  return `<span class="ui-tag room-state">${t("hub.room.choosing")}</span>`;
}
function pickTile(p: NonNullable<RoomSeat["pick"]>, s: RoomSeat) {
  const name = p.character ? CHARACTERS[p.character].name : "";
  const label = p.hidden
    ? t(p.locked ? "hub.room.pick.hiddenLocked" : "hub.room.pick.hidden", {
        name: s.name,
      })
    : name
      ? t(p.locked ? "hub.room.pick.locked" : "hub.room.pick.looking", {
          name: s.name,
          fighter: name,
        })
      : t("hub.room.pick.none", { name: s.name });
  const inner = p.hidden ? `<b aria-hidden="true">?</b>` : (p.art ?? "");
  // No corner badge on the picture: the seat's state tag beside it already
  // says Locked (a padlock) or Ready (a tick), on desktop and phones; the
  // tile's gold or green edge repeats it.
  return `<span class="room-pick${p.hidden ? " is-hidden" : ""}${p.locked ? " is-locked" : p.character ? " is-browsing" : " is-empty"}${s.ready ? " is-ready" : ""}" role="img" aria-label="${esc(label)}" title="${esc(label)}">${inner}</span>`;
}
function seat(s: RoomSeat) {
  const state = s.pick
    ? seatState(s)
    : !s.connected
      ? tag(t("hub.room.offline"))
      : s.ready
        ? `<span class="ui-tag is-ok">${menuIcon("check")}${t("hub.room.ready")}</span>`
        : tag(t("hub.room.choosing"));
  // PvP: the pick is in its own tile (and may be hidden), never in words.
  const fighter = s.pick
    ? s.pick.hidden
      ? t("hub.room.pickHidden")
      : s.pick.character
        ? CHARACTERS[s.pick.character].name
        : ""
    : CHARACTERS[s.character].name;
  // The host wears the Lobby's crown before their name, not a word.
  const sub = [fighter, s.flair ?? ""].filter(Boolean).join(" · ");
  return `<div class="room-seat${s.me ? " is-me" : ""}${s.connected ? "" : " is-away"}${s.pick ? " has-pick" : ""}" data-room-seat="${esc(s.id)}"${s.me ? " data-me" : ""}>${
    s.reportPhoto
      ? `<button type="button" class="room-avatar player-avatar is-reportable" data-room-report-photo="${esc(s.reportPhoto)}" data-room-report-name="${esc(s.name)}" aria-label="${esc(t("hub.room.reportPhoto.aria", { name: s.name }))}" title="${t("hub.room.reportPhoto")}">${s.avatar}</button>`
      : `<span class="room-avatar player-avatar"${s.pick ? "" : ` title="${esc(CHARACTERS[s.character].name)}"`}>${s.avatar}</span>`
  }<span class="room-seat-text"><b>${s.host ? hostCrown({ label: t("hub.room.host"), cls: "room-crown" }) : ""}${esc(s.name)}${s.me ? ` <small class="ui-note">${t("hub.room.you")}</small>` : ""}</b><small class="ui-note room-seat-fighter">${esc(sub || "\u00a0")}</small></span>${s.pick ? `<span class="room-seat-side">${pickTile(s.pick, s)}${state}</span>` : state}</div>`;
}
export function openSeat(
  label: string,
  o: { team?: 0 | 1; watch?: boolean; first?: boolean } = {},
) {
  const inner = `<span class="room-plus" aria-hidden="true"></span><span class="room-seat-text"><b>${o.team !== undefined ? JOIN_TEAM[o.team] : t("hub.seat.invite")}</b><small class="ui-note">${esc(label)}</small></span>`;
  if (o.watch) return `<div class="room-seat is-open">${inner}</div>`;
  return o.team !== undefined
    ? `<button type="button" class="room-seat is-open" data-team="${o.team}" aria-label="${JOIN_TEAM_ARIA[o.team]}">${inner}</button>`
    : `<button type="button" class="room-seat is-open" data-room-invite${o.first ? ' id="invite-friends"' : ""} aria-label="${t("hub.room.invite.aria", { note: esc(label) })}">${inner}</button>`;
}
function banner(d: RoomData) {
  if (d.spire) {
    const zone = d.spire.zone ?? 1,
      z = SPIRE_ZONES[zone] ?? SPIRE_ZONES[1],
      { name, line } = d.spire.challenge ?? {
        name: t("spire.name"),
        line: t("hub.room.spire.line", { zone, name: spireZoneName(z) }),
      };
    return `<div class="room-banner is-boss is-spire" style="--el:${SPIRE_COLOR}">${spireTowerArt(0, "room-spire")}<span class="room-banner-text"><span class="room-row">${elementTag(z.element)}</span><b class="room-banner-name">${esc(name)}</b><small class="ui-note room-banner-line">${esc(line)}</small></span></div>`;
  }
  if (d.mode === "raid" && d.boss) {
    const b = RAID_BOSSES[d.boss];
    return `<div class="room-banner is-boss" style="--el:${b.color}">${raidPortraitImage(d.boss)}<span class="room-banner-text"><span class="room-row">${elementTag(b.element)}<span class="room-stars" aria-label="${t("hub.room.stars", { stars: b.stars })}">${"★".repeat(b.stars)}<i aria-hidden="true">${"★".repeat(3 - b.stars)}</i></span></span><b class="room-banner-name">${esc(bossName(b.id))}</b><small class="ui-note room-banner-line">${esc(bossSignature(d.boss))}</small></span></div>`;
  }
  const line =
    d.mode === "duel"
      ? t("hub.room.banner.duel")
      : d.mode === "teams"
        ? t("hub.room.banner.teams")
        : t("hub.room.banner.ffa");
  return `<div class="room-banner is-mode is-${d.mode}"><span class="room-banner-text"><span class="ui-kicker">${d.arcade ? `${esc(d.arcade.name)} · ` : ""}${firstTo(d.rounds)}</span><b class="room-banner-name">${MODE_NAMES[d.mode]}</b><small class="ui-note room-banner-line">${line}</small></span></div>`;
}
function head(title: string, note: string, extra = "") {
  return `<div class="room-head"><h3 class="ui-h">${esc(title)}</h3>${extra || `<small class="ui-note">${esc(note)}</small>`}</div>`;
}
/** This week's arcade: its fixed rules (private rooms have none). */
function rules(d: RoomData) {
  if (d.mode === "raid" || !d.arcade) return "";
  return `<p class="ui-note room-arcade"><b>${esc(d.arcade.name)}</b> · ${esc(d.arcade.text)} ${t("hub.room.arcadeRules")}</p>`;
}
function notes(d: RoomData) {
  const lines = d.spire
    ? [
        ...(d.spire.problem ? [d.spire.problem] : []),
        d.seats.length === 1
          ? t("hub.room.note.spireSolo")
          : t("hub.room.note.revive"),
        t("hub.room.note.spireSaved"),
      ]
    : d.mode === "raid"
      ? [
          d.seats.length === 1
            ? d.boss && !soloRevives(d.boss)
              ? SOLO_NO_REVIVE
              : t("hub.room.note.raidSolo")
            : t("hub.room.note.revive"),
          t("hub.room.note.rating"),
        ]
      : [
          d.mode === "duel"
            ? t("hub.room.note.duel")
            : d.mode === "ffa"
              ? t("hub.room.note.ffa", { n: d.rounds })
              : t("hub.room.note.teams", { n: d.rounds }),
        ];
  return `<div class="room-notes">${lines.map((l) => `<span>${esc(l)}</span>`).join("")}</div>`;
}

/* -------------------------------------------------------------- seats */

function seats(d: RoomData) {
  const { seats: max, needed } = roomSize(d.mode);
  const room = t("hub.room.code", { code: d.code });
  if (d.mode === "teams") {
    const me = d.seats.find((s) => s.me);
    return ([0, 1] as const)
      .map((side) => {
        const members = d.seats.filter((s) => s.team === side);
        const open = Math.max(0, 2 - members.length);
        const slots = Array.from({ length: open }, (_, k) =>
          !d.watch && me && me.team !== side && k === 0
            ? openSeat(t("hub.room.seat.switch"), { team: side })
            : openSeat(t("hub.room.seat.waiting"), {
                watch: d.watch,
                first: side === 0 && k === 0,
              }),
        ).join("");
        const shuffle =
          side === 1 && d.host && !d.watch
            ? button(t("hub.room.shuffle"), {
                size: "s",
                icon: "shuffle",
                attrs: { id: "shuffle", "data-room-shuffle": true },
              })
            : "";
        return `<div class="room-team is-team-${side}">${head(TEAM_NAMES[side], side === 0 ? room : "", shuffle)}<div class="room-seat-list">${members.map(seat).join("")}${slots}</div></div>`;
      })
      .join("");
  }
  const open = Array.from(
    { length: Math.max(0, max - d.seats.length) },
    (_, k) =>
      openSeat(
        d.mode === "duel"
          ? t("hub.room.seat.opponent")
          : d.mode === "ffa"
            ? d.seats.length + k < needed
              ? t("hub.room.seat.needed")
              : t("hub.room.seat.optional")
            : t("hub.room.seat.open"),
        { watch: d.watch, first: k === 0 },
      ),
  ).join("");
  const title = d.spire
    ? t("hub.room.title.spire")
    : d.mode === "raid"
      ? t("hub.room.title.raid")
      : t("hub.room.title.players");
  return `${head(title, t("hub.room.readyCount", { ready: readyCount(d), total: d.seats.length, room }))}<div class="room-seat-list">${d.seats.map(seat).join("")}${open}</div>`;
}

/**
 * The ⋯ button in the banner's top-right corner, and its menu. A room has no
 * top bar (coins, level, settings: more room for the seats and the picker);
 * Settings, Invite and Leave live here. Chat is the button in the banner's
 * other corner (chat/chat.css places it).
 */
export function more(d: RoomData, o: { leave?: boolean } = {}) {
  const full = d.seats.length >= roomSize(d.mode).seats;
  const item = (
    id: string,
    icon: Parameters<typeof menuIcon>[0],
    label: string,
    danger = false,
  ) =>
    `<button type="button" class="room-menu-item${danger ? " is-danger" : ""}" role="menuitem" data-room-menu="${id}">${menuIcon(icon)}<span>${esc(label)}</span></button>`;
  const items = [
    item("settings", "settings", t("settings.title")),
    item("help", "help", t("settings.howto")),
    ...(d.watch || full
      ? []
      : [item("invite", "add-friend", t("hub.room.menu.invite"))]),
    // The host of a listed room (Rooms): bots in the empty seats, once
    // everyone is ready (2v2, Free-for-all), and Remove for each player.
    ...(d.host && d.listed && !full && d.mode !== "duel" && d.mode !== "raid"
      ? [item("bots", "bot", t("hub.room.bots"))]
      : []),
    ...(d.host && d.listed
      ? d.seats
          .filter((s) => !s.me)
          .map((s) =>
            // Red: it can't be taken back (main.ts asks first).
            item(
              `kick:${s.id}`,
              "block",
              t("hub.room.kick", { name: s.name }),
              true,
            ),
          )
      : []),
    // The pick room has its own red Leave beside the menu: one control
    // for one job (CLAUDE.md, design rule 6), so its menu leaves it out.
    ...(o.leave === false
      ? []
      : [
          d.watch
            ? item(
                "stop-watching",
                "stop-watching",
                t("settings.stopWatching"),
                true,
              )
            : item("leave", "leave", t("hub.room.menu.leave"), true),
        ]),
  ];
  return `<button type="button" class="room-more" data-room-more aria-label="${t("hub.room.menu.aria")}" aria-haspopup="menu" aria-expanded="${!!d.menu}">${menuIcon("more")}</button>${d.menu ? `<div class="room-menu" role="menu" aria-label="${t("hub.room.menu")}">${items.join("")}</div>` : ""}`;
}

/** The seats column (the picker or the watch panel sits beside it). */
export function roomSeatsMarkup(d: RoomData) {
  return `<section class="room-seats" aria-label="${esc(t("hub.room.aria", { mode: MODE_NAMES[d.mode] }))}" data-room-mode="${d.mode}">${banner(d)}${more(d)}<div class="room-seats-body">${seats(d)}${d.teamUp}${rules(d)}</div>${notes(d)}</section>`;
}

/** Watching a room: the panel beside the seats (no picker, no Ready). */
export function roomWatchMarkup(d: RoomData) {
  const watchingRoom = esc(t("hub.room.watching", { code: d.code }));
  return `<section class="ui-panel room-watch" role="region" aria-label="${watchingRoom}"><header class="ui-panel-head"><div class="ui-heading"><span class="ui-kicker">${watchingRoom}</span><h2 class="ui-title">${t("hub.room.watch.title")}</h2></div></header><div class="ui-panel-body"><p class="room-watch-text">${t("hub.room.watch.text")}</p><p class="ui-note">${esc(t("hub.room.watch.who", { names: d.watchers.join(", ") || t("hub.room.watch.justYou") }))}</p></div><footer class="ui-panel-foot"><div class="ui-foot-info"></div><div class="ui-actions">${button(t("settings.stopWatching"), { kind: "danger", icon: "stop-watching", attrs: { id: "stop-watching" } })}</div></footer></section>`;
}
