/**
 * The PvP pick room (owner, 5 Dec 2026: "redesign the champion-select
 * waiting room, inspired by big games"). One screen, three columns, the
 * way team games lay out their pick phase:
 *
 * - your side on the left, the other side on the right (their picks stay
 *   hidden until the match starts: docs/hidden-picks.md);
 * - in the middle the fighter you're looking at, large, with its element,
 *   reach, role and skills, and one big Lock in;
 * - under it every fighter as a small portrait, one tap to look at one;
 * - on top the mode and the pick clock (a matchmade room's countdown) or,
 *   in a private room, how many are ready.
 *
 * Lock in is Ready: one press locks your fighter in and readies you
 * (the server's "ready" locks the pick first); Change undoes both. The
 * match starts when everyone is locked in, or when the clock runs out.
 *
 * Markup only; main.ts gathers the data and wires the clicks
 * (data-pick-*, and the room's own data-room-* and data-team).
 * Styles: themes/poster/pick-room.css.
 */
import { CHARACTERS, FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { abilityIcon } from "../ability-icons";
import { fighterArt, fighterPortrait, svgBackdrop } from "../fighter-art";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { fighterBio, fighterRole, skillName } from "../skill-words";
import { elementTag, esc } from "../ui/components";
import {
  firstTo,
  MODE_NAMES,
  more,
  openSeat,
  TEAM_NAMES,
  type RoomData,
  type RoomSeat,
} from "./room-view";
import { rangeBadge, rangeName } from "./roster-view";

export interface PickRoomData {
  room: RoomData;
  /** The fighter on show in the middle (yours, or the one you tapped). */
  focus: CharacterId;
  /** The skin you wear on each champion, for the big picture. */
  looks: Partial<Record<CharacterId, { skin: string; stage: number } | null>>;
  /** You: locked in and ready, still saving, or neither. */
  me: { ready: boolean; locked: boolean; saving: boolean };
  /** 2v2: what your teammate is looking at or locked in, by fighter. */
  mates: Partial<Record<CharacterId, { name: string; locked: boolean }>>;
  /** Seconds left on the pick clock (a matchmade room), if it runs. */
  clock?: number;
}

const PADLOCK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

/** A seat's state, one colour each: Choosing, Locked (gold), Ready (green). */
function state(s: RoomSeat, random = false) {
  if (!s.connected)
    return `<span class="pr-state is-away">${t("hub.room.offline")}</span>`;
  if (s.ready)
    return `<span class="pr-state is-ready">${menuIcon("check")}${t("hub.room.ready")}</span>`;
  // Roulette: nothing is picked, so only Ready counts.
  if (s.pick?.locked && !random)
    return `<span class="pr-state is-locked">${PADLOCK}${t("hub.room.locked")}</span>`;
  return `<span class="pr-state">${random ? t("hub.pick.notReady") : t("hub.room.choosing")}</span>`;
}

/** A player on one of the two sides: their pick large, their name under it. */
function seat(s: RoomSeat, random = false) {
  // Roulette: nobody picks; every seat is a "?" until the match deals.
  const p = random ? { hidden: true, locked: false } : s.pick;
  const fighter =
    p && !p.hidden && p.character ? CHARACTERS[p.character] : undefined;
  const art = p?.hidden
    ? `<b class="pr-mystery" aria-hidden="true">?</b>`
    : fighter
      ? (p!.art ?? "")
      : `<b class="pr-mystery is-empty" aria-hidden="true">?</b>`;
  // The player, in their portrait and frame, on the pick's corner (as team
  // games badge the champion with the player's icon). Another player's own
  // picture is a button: a tap reports it.
  const portrait = s.reportPhoto
    ? `<button type="button" class="pr-portrait player-avatar is-reportable" data-room-report-photo="${esc(s.reportPhoto)}" data-room-report-name="${esc(s.name)}" aria-label="${esc(t("hub.room.reportPhoto.aria", { name: s.name }))}" title="${t("hub.room.reportPhoto")}">${s.avatar}</button>`
    : `<span class="pr-portrait player-avatar">${s.avatar}</span>`;
  const sub = random
    ? t("hub.pick.randomSeat")
    : p?.hidden
      ? t("hub.room.pickHidden")
      : fighter
        ? fighter.name
        : t("hub.room.choosing");
  const cls = [
    "pr-seat",
    s.me ? "is-me" : "",
    s.connected ? "" : "is-away",
    p?.hidden ? "is-hidden" : "",
    s.ready
      ? "is-ready"
      : p?.locked
        ? "is-locked"
        : fighter
          ? "is-looking"
          : "",
  ]
    .filter(Boolean)
    .join(" ");
  const el = fighter
    ? ` style="--el:var(--el-${fighter.element.toLowerCase()})"`
    : "";
  return `<div class="${cls}" data-room-seat="${esc(s.id)}"${s.me ? " data-me" : ""}${el}><span class="pr-seat-art">${art}</span>${portrait}<span class="pr-seat-text"><b>${s.host ? `<i class="room-crown" role="img" aria-label="${t("hub.room.host")}" title="${t("hub.room.host")}">♛</i>` : ""}${esc(s.name)}${s.me ? ` <small class="pr-you">${t("hub.pick.you")}</small>` : ""}</b><small class="pr-seat-fighter">${esc(sub)}</small>${state(s, random)}</span></div>`;
}

/** The two sides: yours first (left), then the other (right). */
function sides(d: RoomData) {
  const me = d.seats.find((s) => s.me);
  if (d.mode === "teams") {
    const mine = me?.team ?? 0;
    return ([mine, mine === 0 ? 1 : 0] as const).map((side) => {
      const members = d.seats.filter((s) => s.team === side);
      const open = Array.from(
        { length: Math.max(0, 2 - members.length) },
        (_, k) =>
          !d.watch && me && me.team !== side && k === 0
            ? openSeat(t("hub.room.seat.switch"), { team: side })
            : openSeat(t("hub.room.seat.waiting"), {
                watch: d.watch,
                first: k === 0 && side === mine,
              }),
      ).join("");
      return {
        title: TEAM_NAMES[side],
        cls: `is-team-${side}`,
        body: members.map((m) => seat(m)).join("") + open,
      };
    });
  }
  // 1v1 and Free-for-all: you, and everyone else across from you.
  const others = d.seats.filter((s) => !s.me);
  const max = d.mode === "duel" ? 1 : 3;
  const open = Array.from(
    { length: Math.max(0, max - others.length) },
    (_, k) =>
      openSeat(
        d.mode === "duel"
          ? t("hub.room.seat.opponent")
          : d.seats.length + k < 3
            ? t("hub.room.seat.needed")
            : t("hub.room.seat.optional"),
        { watch: d.watch, first: k === 0 },
      ),
  ).join("");
  return [
    {
      title: t("hub.pick.yourSide"),
      cls: "is-team-0",
      body: me ? seat(me, d.random) : "",
    },
    {
      title:
        d.mode === "duel" ? t("hub.pick.opponent") : t("hub.pick.opponents"),
      cls: "is-team-1",
      body: others.map((o) => seat(o, d.random)).join("") + open,
    },
  ];
}

/** The fighter on show, as large as the middle allows, in your skin. */
function splashArt(c: CharacterId, d: PickRoomData) {
  const skin = d.looks[c] ?? undefined;
  return svgBackdrop(
    `pick-splash ${c} ${skin ? JSON.stringify(skin) : ""}`,
    () => fighterArt(c, undefined, skin),
    c,
  );
}

function splash(d: PickRoomData) {
  const c = d.focus;
  const f = CHARACTERS[c];
  const skills = [f.basic, ...f.skills];
  const taken = d.mates[c]?.locked ? d.mates[c]!.name : undefined;
  const { ready, saving } = d.me;
  const cta = ready
    ? `<button type="button" class="pr-cta is-ready" data-pick-change aria-label="${esc(t("hub.pick.changeAria", { name: f.name }))}">${menuIcon("check")}<span>${t("fighters.room.lockedIn")}</span></button><button type="button" class="pr-change" data-pick-change>${t("hub.pick.change")}</button>`
    : saving
      ? `<button type="button" class="pr-cta" disabled>${t("fighters.room.confirming")}</button>`
      : taken
        ? `<button type="button" class="pr-cta" disabled aria-label="${esc(t("fighters.room.takenName", { name: f.name }))}">${t("fighters.taken")}</button>`
        : `<button type="button" class="pr-cta" data-pick-lock="${c}" aria-label="${esc(t("fighters.room.lockInName", { name: f.name }))}">${PADLOCK}<span>${t("fighters.room.lockIn")}</span></button>`;
  return `<div class="pr-splash" style="--el:var(--el-${f.element.toLowerCase()})"><div class="pr-splash-art" role="img" aria-label="${esc(f.name)}">${splashArt(c, d)}</div><div class="pr-splash-info"><span class="pr-splash-tags">${elementTag(f.element)}<span class="ui-tag pr-range">${rangeName(c)}</span></span><b class="pr-splash-name">${esc(f.name)}</b><small class="pr-splash-role">${esc(fighterRole(f))}</small><p class="pr-splash-bio">${esc(fighterBio(f))}</p><span class="pr-skills" role="list" aria-label="${t("hub.pick.skills")}">${skills.map((s) => `<span class="pr-skill" role="listitem" title="${esc(skillName(s))}" aria-label="${esc(skillName(s))}">${abilityIcon(s.name)}</span>`).join("")}</span></div><div class="pr-cta-row">${cta}</div></div>`;
}

/**
 * Roulette with friends: nothing to pick. The middle says what happens
 * (a random fighter each round, bots in the empty seats) over a reel of
 * fighters, with Ready (or Cancel) in Lock in's place.
 */
function roulette(d: PickRoomData) {
  const reel = FIGHTER_IDS.slice(0, 9)
    .map(
      (c) =>
        `<span class="pr-reel-face" style="--el:var(--el-${CHARACTERS[c].element.toLowerCase()})">${fighterPortrait(c)}</span>`,
    )
    .join("");
  const cta = d.me.ready
    ? `<button type="button" class="pr-cta is-ready" data-pick-change>${menuIcon("check")}<span>${t("hub.pick.ready")}</span></button><button type="button" class="pr-change" data-pick-change>${t("hub.pick.cancel")}</button>`
    : `<button type="button" class="pr-cta" data-pick-ready>${menuIcon("check")}<span>${t("hub.pick.ready")}</span></button>`;
  return `<div class="pr-roulette"><div class="pr-reel" aria-hidden="true"><span class="pr-reel-run">${reel}${reel}</span><b class="pr-reel-dice">?</b></div><div class="pr-roulette-text"><b class="pr-splash-name">${t("hub.pick.roulette.title")}</b><p class="pr-roulette-line">${t("hub.pick.roulette.text")}</p></div><div class="pr-cta-row">${cta}</div></div>`;
}

/** Every fighter, small; a tap puts one in the middle. */
function grid(d: PickRoomData) {
  const lockedOut = d.me.ready || d.me.saving;
  return `<div class="pr-grid" role="group" aria-label="${t("hub.pick.fighters")}">${FIGHTER_IDS.map(
    (c) => {
      const f = CHARACTERS[c];
      const mate = d.mates[c];
      const taken = mate?.locked;
      const cls = [
        "pr-tile",
        c === d.focus ? "is-focus" : "",
        taken ? "is-taken" : "",
        mate ? (taken ? "has-mate is-mate-locked" : "has-mate") : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `<button type="button" class="${cls}" data-pick-focus="${c}" aria-pressed="${c === d.focus}" aria-label="${esc(taken ? t("fighters.room.takenName", { name: f.name }) : f.name)}" style="--el:var(--el-${f.element.toLowerCase()})"${lockedOut ? " disabled" : ""}>${fighterPortrait(c)}${mate ? `<small class="pr-mate${mate.locked ? " is-locked" : ""}">${esc(mate.name)}</small>` : ""}${rangeBadge(c)}</button>`;
    },
  ).join("")}</div>`;
}

/** The top bar's middle: the pick clock, or how many are ready. */
function clock(d: PickRoomData) {
  const ready = d.room.seats.filter((s) => s.ready).length;
  const total = d.room.seats.length;
  const all = total > 1 && ready === total;
  const title = all
    ? t("hub.pick.starting")
    : d.room.random
      ? t("hub.pick.roulette.title")
      : t("hub.pick.title");
  if (d.clock !== undefined) {
    const n = Math.max(0, Math.ceil(d.clock));
    return `<div class="pr-clock${n <= 5 ? " is-low" : ""}" role="timer" aria-label="${esc(t("hub.pick.clockAria", { n }))}"><b class="pr-clock-num ui-num">${n}</b><span class="pr-clock-text"><b>${title}</b><small>${n <= 5 && !d.me.ready ? t("hub.pick.timeUp") : t("hub.pick.readyCount", { ready, total })}</small></span></div>`;
  }
  return `<div class="pr-clock is-open"><b class="pr-clock-num ui-num">${ready}<small>/${total}</small></b><span class="pr-clock-text"><b>${title}</b><small>${d.room.random ? t("hub.pick.readyCount", { ready, total }) : t("hub.pick.noClock")}</small></span></div>`;
}

export function pickRoomMarkup(d: PickRoomData) {
  const r = d.room;
  const [mine, theirs] = sides(r);
  const kicker = `${r.arcade ? `${esc(r.arcade.name)} · ` : ""}${firstTo(r.rounds)}`;
  return `<section class="pick-room" data-room-mode="${r.mode}" aria-label="${esc(t("hub.room.aria", { mode: MODE_NAMES[r.mode] }))}"><header class="pr-top"><div class="pr-mode"><span class="pr-kicker">${kicker}</span><b class="pr-mode-name">${MODE_NAMES[r.mode]}</b></div>${clock(d)}<div class="pr-top-end"><div class="pr-menu">${more(r)}</div>${r.host && r.mode === "teams" ? `<button type="button" class="pr-shuffle" id="shuffle" data-room-shuffle aria-label="${t("hub.room.shuffle")}" title="${t("hub.room.shuffle")}">${menuIcon("shuffle")}</button>` : ""}<button type="button" class="pr-leave" id="leave" data-pick-leave aria-label="${t("fighters.room.leave")}" title="${t("fighters.room.leave")}">${menuIcon("leave")}</button></div></header><section class="pr-side ${mine.cls} is-mine" aria-label="${esc(mine.title)}"><h3 class="pr-side-title">${esc(mine.title)}</h3><div class="pr-seats">${mine.body}</div>${r.teamUp}</section><section class="pr-center${r.random ? " is-roulette" : ""}">${r.random ? roulette(d) : `${splash(d)}${grid(d)}`}</section><section class="pr-side ${theirs.cls} is-theirs" aria-label="${esc(theirs.title)}"><h3 class="pr-side-title">${esc(theirs.title)}</h3><div class="pr-seats">${theirs.body}</div>${r.random ? "" : `<p class="pr-hidden-note">${t("hub.pick.hiddenNote")}</p>`}</section></section>`;
}
