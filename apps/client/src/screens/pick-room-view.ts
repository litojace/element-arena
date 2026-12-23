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
 * Raids and the Spire use it too (owner, 7 Dec 2026: "the raid and Spire
 * pick room in the new style; in a party everyone is a teammate, there are
 * no two sides"): your whole party on the left, the boss (or the Spire's
 * floor) on the right in the other side's place, with the fighters that
 * have a trick against it; those wear a star on their tile and say their
 * trick beside the fighter on show. Nothing is hidden and nothing is
 * taken: a raid party may bring the same fighter twice.
 *
 * Markup only; main.ts gathers the data and wires the clicks
 * (data-pick-*, and the room's own data-room-* and data-team).
 * Styles: themes/poster/pick-room.css.
 */
import { hostCrown } from "../host-crown";
import { CHARACTERS, FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKIN_BY_ID } from "../../../../packages/shared/src/shop";
import type { RaidLoadout } from "../../../../packages/shared/src/raid";
import { abilityIcon } from "../ability-icons";
import { fighterPortrait } from "../fighter-art";
import { fighterStageArt, previewLook, RIG_FRAME } from "../fighter-selection";
import { attackRange } from "../fighter-facts";
import { stageLight } from "../stage-light";
import { SKILL_ORDER, skillWhen, type SkillSlot } from "../skills-window";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import {
  comboName,
  comboText,
  fighterRole,
  skillName,
  skillText,
} from "../skill-words";
import {
  bar,
  elementName,
  elementTag,
  esc,
  type RarityName,
} from "../ui/components";
import { elementIcon } from "../element-icons";
import {
  firstTo,
  MODE_NAMES,
  more,
  openSeat,
  TEAM_NAMES,
  type RoomData,
  type RoomSeat,
} from "./room-view";
import { fighterStats, rangeBadge } from "./roster-view";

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
  /** Your keys for the skills, as the list shows them. */
  keys: { skills: string[]; basic: string };
  /** Your shared looks (Colors, aura…) for the live fighter. */
  look: RaidLoadout;
  /** Low graphics: the still fighter, no live rig. */
  low: boolean;
  /** The skill whose words are open (a phone shows them on a tap). */
  skillOpen?: SkillSlot | "combo";
  /**
   * The pets your side brings, by seat id (yours, and a 2v2 teammate's):
   * none for a seat without one. Never another side's.
   */
  pets?: Record<string, PickPet>;
  /** The seat whose pet note is open (a tap on its pet). */
  petOpen?: string;
  /** A raid or Spire room: the foe in the other side's place. */
  raid?: RaidPick;
}

/** The boss (or the Spire's floor) a raid party picks against. */
export interface RaidPick {
  /** "Raid" or "The Spire · Zone 2": the top bar's kicker. */
  kicker: string;
  /** The boss's name, or the floor's. */
  name: string;
  /** Its colour (a boss's own, the Spire's violet). */
  color: string;
  /** Its picture (markup). */
  art: string;
  /** Where its body and face are in a wide painting (--cx/--cy, --fx/--fy). */
  frame?: string;
  /** Its element and stars, as tags (markup). */
  tags: string;
  /** How to win, in a line. */
  line: string;
  /** Fighters with a trick against it, and what each does. */
  tricks: Partial<Record<CharacterId, { skill: string; text: string }>>;
  /** The rules that matter here (a revive, rating, what is saved). */
  notes: string[];
}

/**
 * A pet on your side (owner, 6 Dec 2026: "a small icon while picking a
 * champion, right before a match"). Its power works only when no enemy
 * is a person (docs/pets.md): `on` here, `company` against people,
 * `asleep` without a plan.
 */
export interface PickPet {
  /** Its face, in the skin it wears (pet-art.ts; "" while that loads). */
  art: string;
  /** The skin's name (the species' own for its Classic look). */
  name: string;
  species: string;
  /** Its rarity, for the ring (a `--r-*` token). */
  rarity: RarityName;
  power: { name: string; text: string };
  state: "on" | "company" | "asleep";
}

/** A pet's state in words (the dot says "on" alone). */
function petState(p: PickPet) {
  return p.state === "on"
    ? t("hub.pick.pet.on")
    : p.state === "company"
      ? t("hub.pick.pet.company")
      : // One short line on a card (the Shop's "Power asleep" took two
        // in Vietnamese, and the pick gave up the room).
        t("hub.pick.pet.asleep");
}

/**
 * The pet on a player's card: its face, its name and its power's state in
 * one row (a tap opens its note). Your side's only.
 */
function petRow(s: RoomSeat, pet: PickPet | undefined, open: boolean) {
  if (!pet) return "";
  const label = t("hub.pick.pet.aria", {
    player: s.name,
    pet: pet.name,
    state: petState(pet),
  });
  return `<button type="button" class="pr-pet${pet.state === "on" ? " is-on" : ""}" data-rarity="${pet.rarity}" data-pick-pet="${esc(s.id)}" aria-expanded="${open}" aria-label="${esc(label)}"><span class="pr-pet-ring"><span class="pr-pet-face">${pet.art}</span>${pet.state === "on" ? '<i class="pr-pet-dot" aria-hidden="true"></i>' : ""}</span><span class="pr-pet-words" aria-hidden="true"><b>${esc(pet.name)}</b><small>${esc(petState(pet))}</small></span></button>`;
}

/** The open pet's note, under its side's seats: what it does this match. */
function petNote(d: PickRoomData) {
  const id = d.petOpen;
  const pet = id ? d.pets?.[id] : undefined;
  if (!id || !pet) return "";
  const why =
    pet.state === "on"
      ? t("hub.pick.pet.onNote")
      : pet.state === "company"
        ? t("hub.pick.pet.companyNote")
        : t("hub.pick.pet.asleepNote");
  return `<button type="button" class="pr-pet-note is-${pet.state}" data-pick-pet="${esc(id)}" aria-live="polite"><b class="pr-pet-name">${esc(pet.name)}${pet.name === pet.species ? "" : ` <small>${esc(pet.species)}</small>`}</b><span class="pr-pet-state">${esc(petState(pet))}</span><span class="pr-pet-power"><b>${esc(pet.power.name)}</b> ${esc(pet.power.text)}</span><small class="pr-pet-why">${esc(why)}</small></button>`;
}

/** A trick against the boss: a small star on the fighter's tile. */
const PR_STAR =
  '<svg class="pr-star" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9Z" fill="currentColor"/></svg>';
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
function seat(
  s: RoomSeat,
  random = false,
  pet = "",
  /** Another card of this side has a pet row: this one keeps its room
   * (empty, nothing drawn), so the column's picks and rows line up. */
  sideHasPet = false,
) {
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
  // The champion's element and reach, as the tiles and the card show them
  // (icons: the card is narrow on a phone; their names are their labels).
  const tokens = fighter
    ? `<span class="pr-seat-tokens"><span class="ui-element is-icon" role="img" style="--el:var(--el-${fighter.element.toLowerCase()})" aria-label="${esc(elementName(fighter.element))}" title="${esc(elementName(fighter.element))}">${elementIcon(fighter.element)}</span>${rangeBadge(p!.character!)}</span>`
    : "";
  const crown = s.host
    ? hostCrown({ label: t("hub.room.host"), cls: "room-crown" })
    : "";
  return `<div class="${cls}" data-room-seat="${esc(s.id)}"${s.me ? " data-me" : ""}${el}><span class="pr-seat-figure"><span class="pr-seat-art">${art}</span>${portrait}</span><span class="pr-seat-text"><b>${crown}${esc(s.name)}${s.me ? ` <small class="pr-you">${t("hub.pick.you")}</small>` : ""}</b><small class="pr-seat-fighter">${esc(sub)}</small><span class="pr-seat-row">${state(s, random)}${tokens}</span></span>${pet || (sideHasPet ? '<span class="pr-pet-space" aria-hidden="true"></span>' : "")}</div>`;
}

/** A seat a bot takes once everyone is ready (a party's own 2v2). */
const botSeat = () =>
  `<div class="room-seat is-open is-bot"><span class="room-plus" aria-hidden="true">${menuIcon("bot")}</span><span class="room-seat-text"><b>${t("hub.pick.botSeat")}</b><small class="ui-note">${t("hub.pick.botSeatLine")}</small></span></div>`;

/** The two sides: yours first (left), then the other (right). */
function sides(d: RoomData, pick?: PickRoomData) {
  const me = d.seats.find((s) => s.me);
  // A raid: everyone is on your side, you first, then open seats to fill.
  if (pick?.raid) {
    const ordered = [
      ...d.seats.filter((s) => s.me),
      ...d.seats.filter((s) => !s.me),
    ];
    // The open seats as one Invite under the cards: four full slots left
    // the players' cards too small on a phone.
    const free = Math.max(0, 4 - ordered.length);
    const open = free
      ? openSeat(t("hub.pick.openSeats", { n: free }), {
          watch: d.watch,
          first: true,
        })
      : "";
    return [
      {
        title: t("hub.pick.yourParty"),
        // Three or four: a phone lays each card out as a row (pick-room.css).
        cls: `is-team-0 is-party${ordered.length >= 3 ? " is-crowded" : ""}`,
        body: ordered.map((m) => seat(m)).join(""),
        after: open,
      },
      { title: t("hub.pick.foe"), cls: "is-foe", body: foe(pick) },
    ];
  }
  const pet = (s: RoomSeat) =>
    petRow(s, pick?.pets?.[s.id], pick?.petOpen === s.id);
  // A pet row on any card of a side: every card of it keeps that room.
  const room = (list: RoomSeat[]) => list.some((m) => !!pick?.pets?.[m.id]);
  if (d.mode === "teams") {
    const mine = me?.team ?? 0;
    return ([mine, mine === 0 ? 1 : 0] as const).map((side) => {
      const members = d.seats.filter((s) => s.team === side);
      const open = Array.from(
        { length: Math.max(0, 2 - members.length) },
        (_, k) =>
          // A party's own 2v2: a bot sits here once everyone is ready, so
          // nobody switches over and the friends stay together.
          d.botsFill && side !== mine
            ? botSeat()
            : !d.watch && me && me.team !== side && k === 0
              ? openSeat(t("hub.room.seat.switch"), { team: side })
              : openSeat(t("hub.room.seat.waiting"), {
                  watch: d.watch,
                  first: k === 0 && side === mine,
                }),
      ).join("");
      return {
        title: TEAM_NAMES[side],
        cls: `is-team-${side}`,
        body:
          members.map((m) => seat(m, false, pet(m), room(members))).join("") +
          open,
      };
    });
  }
  // 1v1 and Free-for-all: you, and everyone else across from you.
  const others = d.seats.filter((s) => !s.me);
  const max = d.mode === "duel" ? 1 : 3;
  const open = Array.from(
    { length: Math.max(0, max - others.length) },
    (_, k) =>
      // Roulette or a party's Free-for-all with bots: a bot sits here once
      // everyone is ready ("Just us" has none: the seat waits for a friend,
      // if any). A listed room keeps its open seats: anyone may take them.
      d.botsFill && !d.listed
        ? botSeat()
        : openSeat(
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
      body: me ? seat(me, d.random, pet(me)) : "",
    },
    {
      title:
        d.mode === "duel" ? t("hub.pick.opponent") : t("hub.pick.opponents"),
      cls: "is-team-1",
      body:
        others.map((o) => seat(o, d.random, "", room(others))).join("") + open,
    },
  ];
}

/**
 * The other side's place in a raid: the boss (or the Spire's floor), large,
 * how to win, then the fighters with a trick against it, each a button
 * that puts that fighter on show.
 */
function foe(d: PickRoomData) {
  const r = d.raid!;
  const picks = (Object.keys(r.tricks) as CharacterId[])
    .map((c) => {
      const f = CHARACTERS[c];
      return `<button type="button" class="pr-foe-pick${c === d.focus ? " is-focus" : ""}" data-pick-focus="${c}" aria-label="${esc(t("hub.pick.trickAria", { name: f.name, skill: r.tricks[c]!.skill }))}" style="--el:var(--el-${f.element.toLowerCase()})"${d.me.ready || d.me.saving ? " disabled" : ""}>${fighterPortrait(c)}</button>`;
    })
    .join("");
  return `<div class="pr-foe" style="--foe:${r.color}"><span class="pr-foe-art${r.frame ? " is-framed" : ""}"${r.frame ? ` style="${r.frame}"` : ""}>${r.art}</span><span class="pr-foe-text"><span class="pr-foe-tags">${r.tags}</span><b class="pr-foe-name">${esc(r.name)}</b><small class="pr-foe-line">${esc(r.line)}</small></span></div>${picks ? `<div class="pr-foe-picks"><small class="pr-foe-kicker">${t("hub.pick.goodPicks")}</small><div class="pr-foe-row">${picks}</div></div>` : ""}`;
}

/**
 * The fighter on show (owner, 5 Dec 2026: "like the Shop"): on a stage lit
 * by the rarity of the skin you wear on it, the live fighter in that skin
 * moving as in the Shop and the roster (shop-preview.ts mounts on
 * `.fighter-rig-stage`; main.ts keeps it across redraws), its name and
 * role beside it (no skin words: owner, 5 Dec); every stat as a bar and every skill as a row,
 * on show without a tap; Lock in under the stage.
 */
function show(d: PickRoomData) {
  const c = d.focus;
  const f = CHARACTERS[c];
  const worn = d.looks[c] ?? null;
  const skin = worn ? CHAMPION_SKIN_BY_ID[worn.skin] : undefined;
  const rarity = (skin?.rarity ?? "common") as RarityName;
  const taken = d.mates[c]?.locked ? d.mates[c]!.name : undefined;
  const trick = d.raid?.tricks[c];
  const { ready, saving } = d.me;
  const cta = ready
    ? `<button type="button" class="pr-cta is-ready" data-pick-change aria-label="${esc(t("hub.pick.changeAria", { name: f.name }))}">${menuIcon("check")}<span>${t("fighters.room.lockedIn")}</span></button><button type="button" class="pr-change" data-pick-change aria-label="${t("hub.pick.change")}" title="${t("hub.pick.change")}">${menuIcon("again")}<span>${t("hub.pick.change")}</span></button>`
    : saving
      ? `<button type="button" class="pr-cta" disabled>${t("fighters.room.confirming")}</button>`
      : taken
        ? `<button type="button" class="pr-cta" disabled aria-label="${esc(t("fighters.room.takenName", { name: f.name }))}">${t("fighters.taken")}</button>`
        : `<button type="button" class="pr-cta" data-pick-lock="${c}" aria-label="${esc(t("fighters.room.lockInName", { name: f.name }))}">${PADLOCK}<span>${t("fighters.room.lockIn")}</span></button>`;
  const stats = fighterStats(c)
    .map(
      ([label, value, max]) =>
        `<span class="pr-stat"><small>${esc(label)}</small>${bar(value, max, { label, color: `var(--el-${f.element.toLowerCase()})` })}<b class="ui-num">${value}</b></span>`,
    )
    .join("");
  const skills = SKILL_ORDER.map((slot: SkillSlot) => {
    const a = slot === "basic" ? f.basic : f.skills[slot];
    const key = slot === "basic" ? d.keys.basic : d.keys.skills[slot];
    const open = d.skillOpen === slot;
    return `<li class="pr-skill-row${slot === 3 ? " is-ult" : ""}${open ? " is-open" : ""}"><button type="button" class="pr-skill-btn" data-pick-skill="${slot}" aria-expanded="${open}"><span class="pr-skill-icon">${abilityIcon(a.name)}</span><span class="pr-skill-text"><b>${esc(skillName(a))}</b><small>${esc(skillText(a))}</small></span><span class="pr-skill-key"><kbd>${esc(key)}</kbd><small class="ui-num">${esc(skillWhen(c, slot))}</small></span></button></li>`;
  }).join("");
  // A phone shows the skills as a row of icons and one skill's words
  // under it (the one tapped; the first until then).
  // A phone: the tapped skill's words drop down from its row, over the
  // fighters under it (owner, 5 Dec 2026: "tap to expand"); a tap on them,
  // or on the skill again, puts them away.
  let detail = "";
  if (d.skillOpen !== undefined && d.skillOpen !== "combo") {
    const slot = d.skillOpen;
    const oa = slot === "basic" ? f.basic : f.skills[slot];
    detail = `<button type="button" class="pr-skill-detail" data-pick-skill="${slot}" aria-live="polite"><b>${esc(skillName(oa))} <small class="ui-num">${esc(skillWhen(c, slot))}</small></b><span>${esc(skillText(oa))}</span></button>`;
  }
  const range = `<span class="ui-tag pr-range is-${attackRange(c)}">${rangeBadge(c)}${t(attackRange(c) === "long" ? "hub.pick.range.long" : "hub.pick.range.close")}</span>`;
  return `<div class="pr-show" style="--el:var(--el-${f.element.toLowerCase()})"><div class="pr-stage-col"><section class="pr-stage" data-rarity="${rarity}" data-pick-stage aria-label="${esc(f.name)}"><div class="fighter-rig-stage pr-rig${d.low ? " is-still" : ""}" data-preview-champion="${c}" data-preview-item="${esc(worn?.skin ?? "")}" data-preview-stage="${worn?.stage ?? 1}" data-preview-look="${previewLook(d.look)}" data-preview-action="idle" role="img" aria-label="${esc(f.name)}">${stageLight(RIG_FRAME, "pick")}${fighterStageArt(c, "pick", worn, d.look)}</div></section><div class="pr-cta-row">${cta}</div></div><section class="pr-info" aria-label="${esc(f.name)}"><div class="pr-plate"><b class="pr-splash-name">${esc(f.name)}</b><span class="pr-splash-tags">${elementTag(f.element)}${range}</span><small class="pr-plate-line">${esc(fighterRole(f))}</small>${trick ? `<small class="pr-trick">${PR_STAR}<span><b>${esc(t("hub.pick.trick", { foe: d.raid!.name }))}</b> ${esc(trick.skill)}: ${esc(trick.text)}</span></small>` : ""}</div><div class="pr-stats">${stats}</div><div class="pr-skills-wrap"><ol class="pr-skills">${skills}</ol>${detail}</div><div class="pr-combo-wrap"><button type="button" class="pr-combo" data-pick-skill="combo" aria-expanded="${d.skillOpen === "combo"}"><span class="pr-combo-tag">${t("fighters.combo")}</span><span class="pr-combo-text"><b>${esc(comboName(c))}</b> <span class="pr-combo-words">${esc(comboText(c))}</span></span><i class="pr-combo-more" aria-hidden="true">${d.skillOpen === "combo" ? "▴" : "▾"}</i></button>${d.skillOpen === "combo" ? `<button type="button" class="pr-skill-detail is-combo" data-pick-skill="combo" aria-live="polite"><b>${esc(comboName(c))}</b><span>${esc(comboText(c))}</span></button>` : ""}</div></section></div>`;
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
  return `<div class="pr-roulette"><div class="pr-reel" aria-hidden="true"><span class="pr-reel-run">${reel}${reel}</span><b class="pr-reel-dice">?</b></div><div class="pr-roulette-text"><b class="pr-splash-name">${t("hub.pick.roulette.title")}</b><p class="pr-roulette-line">${t(d.room.botsFill ? "hub.pick.roulette.text" : "hub.pick.roulette.textUs")}</p></div><div class="pr-cta-row">${cta}</div></div>`;
}

/** Every fighter, small; a tap puts one in the middle. */
function grid(d: PickRoomData) {
  const lockedOut = d.me.ready || d.me.saving;
  // Your teammate's pick in your team's colour (themes/poster/pick-room.css).
  const red =
    d.room.mode === "teams" && d.room.seats.find((s) => s.me)?.team === 1;
  return `<div class="pr-grid${red ? " is-red-team" : ""}" role="group" aria-label="${t("hub.pick.fighters")}">${FIGHTER_IDS.map(
    (c) => {
      const f = CHARACTERS[c];
      const mate = d.mates[c];
      const taken = mate?.locked;
      const trick = !!d.raid?.tricks[c];
      const cls = [
        "pr-tile",
        trick ? "has-trick" : "",
        c === d.focus ? "is-focus" : "",
        taken ? "is-taken" : "",
        mate ? (taken ? "has-mate is-mate-locked" : "has-mate") : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `<button type="button" class="${cls}" data-pick-focus="${c}" aria-pressed="${c === d.focus}" aria-label="${esc(taken ? t("fighters.room.takenName", { name: f.name }) : f.name)}" style="--el:var(--el-${f.element.toLowerCase()})"${lockedOut ? " disabled" : ""}>${fighterPortrait(c)}${mate ? `<small class="pr-mate${mate.locked ? " is-locked" : ""}">${esc(mate.name)}</small>` : ""}${trick ? `<span class="pr-tile-trick" title="${esc(t("hub.pick.goodPicks"))}">${PR_STAR}</span>` : ""}${rangeBadge(c)}</button>`;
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
  const [mine, theirs] = sides(r, d);
  // Custom rooms don't move rank (owner, 5 Dec 2026): their kicker says
  // so instead of the rounds, which the 0/N beside it already shows (both
  // on one line was too long for a phone).
  const kicker = d.raid
    ? esc(d.raid.kicker)
    : r.unranked
      ? t("hub.rooms.unranked")
      : `${r.arcade ? `${esc(r.arcade.name)} · ` : ""}${firstTo(r.rounds)}`;
  const modeName = d.raid ? esc(d.raid.name) : MODE_NAMES[r.mode];
  // A raid's rules under your party (as the pets' note sits there in PvP).
  const notes = d.raid?.notes.length
    ? `<ul class="pr-raid-notes">${d.raid.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`
    : "";
  return `<section class="pick-room${d.raid ? " is-raid" : ""}"${d.raid ? ` style="--foe:${d.raid.color}"` : ""} data-room-mode="${r.mode}" aria-label="${esc(t("hub.room.aria", { mode: MODE_NAMES[r.mode] }))}"><header class="pr-top"><div class="pr-mode"><span class="pr-kicker">${kicker}</span><b class="pr-mode-name">${modeName}</b></div>${clock(d)}<div class="pr-top-end"><div class="pr-menu">${more(r, { leave: false })}</div>${r.host && r.mode === "teams" ? `<button type="button" class="pr-shuffle" id="shuffle" data-room-shuffle aria-label="${t("hub.room.shuffle")}" title="${t("hub.room.shuffle")}">${menuIcon("shuffle")}</button>` : ""}<button type="button" class="pr-leave" id="leave" data-pick-leave aria-label="${t("fighters.room.leave")}" title="${t("fighters.room.leave")}">${menuIcon("leave")}</button></div></header><section class="pr-side ${mine.cls} is-mine" aria-label="${esc(mine.title)}"><h3 class="pr-side-title">${esc(mine.title)}</h3><div class="pr-seats">${mine.body}</div>${"after" in mine ? mine.after : ""}${petNote(d)}${r.teamUp}${notes}</section><section class="pr-center${r.random ? " is-roulette" : ""}">${r.random ? roulette(d) : `${show(d)}${grid(d)}`}</section>${d.raid ? `<section class="pr-side ${theirs.cls} is-theirs" aria-label="${esc(theirs.title)}" style="--foe:${d.raid.color}"><h3 class="pr-side-title">${esc(theirs.title)}</h3>${theirs.body}</section>` : `<section class="pr-side ${theirs.cls} is-theirs" aria-label="${esc(theirs.title)}"><h3 class="pr-side-title">${esc(theirs.title)}</h3><div class="pr-seats">${theirs.body}</div>${r.random ? "" : `<p class="pr-hidden-note">${t("hub.pick.hiddenNote")}</p>`}</section>`}</section>`;
}
