/**
 * Raids (UI remodel step 5, docs/ui-remodel/PLAN.md): the boss list (every
 * boss as a card) and a boss's page (its art on the stage; Party · Attacks ·
 * Rewards · Guide). Markup and rules only (no DOM);
 * screens/raid-hall.ts wires it up.
 *
 * Raids have one difficulty: a boss's "difficulty" is its 1–3 stars. The
 * other bosses open after the first Grumblecrag clear, so a new player sees
 * locked cards that say why.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { Friend } from "../../../../packages/shared/src/accounts";
import { soloRevives } from "../raid-solo";
import {
  RAID_BOSSES,
  RAID_BOSS_ORDER,
  RAID_REWARDS,
  bossClears,
  frameStars,
  raidAttacksOf,
  raidPerksOf,
  type RaidAttack,
  type RaidBossId,
  type RaidProgress,
} from "../../../../packages/shared/src/raid";
import { raidGoals, type RaidGoal } from "../raid-presentation";
import {
  RAID_PORTRAIT,
  RAID_SPLASH,
  raidPortraitImage,
  raidSplashImage,
} from "../raid-splash-art";
import snoozakuMobile from "../art/raid-splash/somnara-mobile.webp";
import spirePoster from "../art/spire/tower-portrait.webp";
import { fighterAvatar, fighterPortrait } from "../fighter-art";
import { friendStatus } from "./friends-view";
import { itemPicture } from "../shop-ui";
import { itemFacts, type ItemPreview } from "../item-preview";
import { menuIcon } from "../menu-icons";
import { bossAttackArt } from "../boss-attack-art";
import {
  actionBar,
  actions,
  avatar,
  bar,
  button,
  chips,
  elementTag,
  emptyState,
  esc,
  iconButton,
  rarityTag,
  segmented,
  tabs,
  tag,
  type Presence,
  type RarityName,
} from "../ui/components";
import { cosmeticTier } from "../../../../packages/shared/src/cosmetic-tier";
import type { SpireProgress } from "../../../../packages/shared/src/spire";
import { spireCard, spireMarkup, type SpireTab } from "./spire-view";
import { t } from "../i18n";
import { titleColorOf } from "../title-colors";
import { titleTag } from "../title-tag";
import { elementName } from "../ui/components";
import {
  attackName,
  attackSummary,
  attackTip,
  bossBlurb,
  bossEpithet,
  bossSignature,
  raidChapterLines,
  raidPerk,
  rewardDescription,
  rewardGoal,
} from "../raid-words";

export type RaidTab = "party" | "attacks" | "rewards" | "guide";
export const RAID_TABS: [RaidTab, string][] = [
  ["party", t("raid.tab.party")],
  ["attacks", t("raid.tab.attacks")],
  ["rewards", t("raid.tab.rewards")],
  ["guide", t("raid.tab.guide")],
];
export type RaidFilter = "all" | "open" | "1" | "2" | "3";
export const RAID_FILTERS: [RaidFilter, string, string][] = [
  ["all", t("raid.filter.all"), t("raid.filter.all.label")],
  ["open", t("raid.filter.open"), t("raid.filter.open.label")],
  ["1", "★", t("raid.filter.stars.1")],
  ["2", "★★", t("raid.filter.stars.2")],
  ["3", "★★★", t("raid.filter.stars.3")],
];
/** Up to four raiders: you and three more. */
export const RAID_SEATS = 4;

export interface RaidView {
  /** The boss list, a boss's page, or the Spire's page. */
  mode: "hall" | "boss" | "spire";
  /** The Spire page's tab. */
  spireTab?: SpireTab;
  spireFloor?: number;
  /** The Spire zone picked to climb (default: the highest open to you). */
  spireZone?: number;
  boss: RaidBossId;
  tab: RaidTab;
  filter: RaidFilter;
  /** The attack shown large on the Attacks tab; the boss's first by default. */
  attack: RaidAttack | null;
  /** Solo (straight in) or With party (a room your party follows you into). */
  play: "solo" | "party";
  /** Friends invited from this page (the button says Invited). */
  invited: string[];
  /** The last answer worth telling (an invite refused, …). */
  status: string;
}
export interface RaidSeat {
  id: string;
  name: string;
  character: CharacterId;
  leader: boolean;
  me: boolean;
}
export interface RaidData {
  /** Saved raid progress; null when signed out or unavailable. */
  progress: RaidProgress | null;
  /** Your Spire climb (GET /api/spire); null when unavailable. */
  spire?: SpireProgress | null;
  loading: boolean;
  problem: string;
  me: { name: string; character: CharacterId };
  /** Your Lobby party (you included), or empty when you play alone. */
  party: RaidSeat[];
  /** You lead your party, or have none: you can start. */
  leader: boolean;
  /** Your friends (online first), or null while loading / unavailable. */
  friends: Friend[] | null;
  /** Friends with an invitation from you still open (any screen). */
  invited?: readonly string[];
  /** You are in a room already (a raid can't start from here). */
  inRoom: boolean;
}

export const raidView = (
  boss: RaidBossId = "grumblecrag",
  extra: Partial<RaidView> = {},
): RaidView => ({
  mode: "hall",
  boss,
  tab: "party",
  filter: "all",
  attack: null,
  play: "solo",
  invited: [],
  status: "",
  ...extra,
});

/* ------------------------------------------------------------- rules */

/** The other bosses open after any Grumblecrag clear. */
export function raidUnlocked(p: RaidProgress | null, boss: RaidBossId) {
  if (boss === "grumblecrag") return true;
  return (p?.bosses?.grumblecrag?.clears ?? p?.clears ?? 0) > 0;
}
/** Clears of one boss (old saves kept Grumblecrag's at the top level). */
export function bossClearCount(p: RaidProgress | null, boss: RaidBossId) {
  return (
    p?.bosses?.[boss]?.clears ?? (boss === "grumblecrag" ? (p?.clears ?? 0) : 0)
  );
}
export function rewardCounts(p: RaidProgress | null, boss: RaidBossId) {
  const total = RAID_REWARDS.filter((r) => r.boss === boss).length;
  const earned = p ? raidGoals(p, boss).filter((g) => g.done).length : 0;
  return { earned, total };
}
/** The bosses the hall shows under a filter, in the game's order. */
export function hallBosses(filter: RaidFilter, p: RaidProgress | null) {
  return RAID_BOSS_ORDER.filter((id) => {
    const b = RAID_BOSSES[id];
    if (filter === "open") return b.playable && !bossClearCount(p, id);
    if (filter === "all") return true;
    return b.stars === Number(filter);
  });
}
/** Fighters with a trick against a boss (RAID_BOSS_PERKS). */
export function bossTricks(boss: RaidBossId) {
  return Object.keys(raidPerksOf(boss)).map((c) => ({
    character: c as CharacterId,
    ...raidPerk(boss, c as CharacterId)!,
  }));
}
/** Who sits in the four seats: you first, then your party. */
export function raidSeats(d: RaidData): RaidSeat[] {
  const me = d.party.find((s) => s.me) ?? {
    id: "me",
    name: d.me.name,
    character: d.me.character,
    leader: true,
    me: true,
  };
  return [
    { ...me, character: d.me.character },
    ...d.party.filter((s) => !s.me),
  ].slice(0, RAID_SEATS);
}
/** A friend you could invite to your party now. */
export const canInvite = (f: Friend, d: RaidData) =>
  !!f.online &&
  f.activity !== "match" &&
  f.activity !== "practice" &&
  !d.party.some((s) => s.id === f.id);
/** What Solo / With party will do, and whether Start raid can go now. */
export function startState(view: RaidView, d: RaidData) {
  const b = RAID_BOSSES[view.boss];
  const size = Math.max(1, d.party.length);
  const play: RaidView["play"] = size > 1 ? "party" : view.play;
  const reason = !b.playable
    ? t("raid.start.soon", { boss: b.name })
    : !raidUnlocked(d.progress, view.boss)
      ? t("raid.start.locked", { boss: b.name })
      : d.inRoom
        ? t("raid.start.inRoom")
        : !d.leader
          ? t("raid.start.notLeader")
          : "";
  const note = reason
    ? reason
    : play === "solo"
      ? soloRevives(view.boss)
        ? t("raid.start.soloRevive")
        : t("raid.start.soloNoRevive")
      : size > 1
        ? t("raid.start.partySeats", { n: size, seats: RAID_SEATS })
        : t("raid.start.room", { seats: RAID_SEATS });
  // Solo against a ★★★ boss: no self-revive, so the note is a warning.
  const warn = !reason && play === "solo" && !soloRevives(view.boss);
  return { play, ok: !reason, reason, note, soloLocked: size > 1, warn };
}
/** The attack the Attacks tab shows large: the picked one, or the boss's first. */
export const shownAttack = (view: RaidView) =>
  view.attack && raidAttacksOf(view.boss).includes(view.attack)
    ? view.attack
    : raidAttacksOf(view.boss)[0];

/* ------------------------------------------------------------ pieces */

const stars = (n: number) =>
  `<span class="rh-stars" role="img" aria-label="${esc(t("raid.stars", { n }))}">${"★".repeat(n)}<i aria-hidden="true">${"★".repeat(3 - n)}</i></span>`;
const lockIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>`;
const fighterChip = (c: CharacterId, size = 26) =>
  avatar(fighterPortrait(c), { element: CHARACTERS[c].element, size });
const presenceOf = (f: Friend): Presence =>
  !f.online
    ? "away"
    : f.activity === "match" || f.activity === "practice"
      ? "busy"
      : f.activity === "town"
        ? "plaza"
        : "online";

/** The picture on a boss's card in the hall (Snoozaku's is wider). */
const cardPicture = (id: RaidBossId) =>
  id === "somnara" ? snoozakuMobile : RAID_PORTRAIT[id];
/**
 * Every picture Raids shows, for warmRaidPictures (raid-hall.ts), in two
 * waves: `hall`, what opening Raids shows (the Spire's poster and each
 * boss's card, in the hall's order), then `more`, a tap further in (each
 * boss's painting on its page, a room's banner, the player card's
 * trophies). About 1 MB and 2.3 MB.
 */
export function raidPictures() {
  const hall = [spirePoster, ...hallBosses("all", null).map(cardPicture)];
  const more = RAID_BOSS_ORDER.flatMap((id) => [
    RAID_SPLASH[id].hero,
    RAID_PORTRAIT[id],
    RAID_SPLASH[id].thumb,
  ]).filter((url) => !hall.includes(url));
  return { hall, more };
}

function bossCard(id: RaidBossId, d: RaidData) {
  const b = RAID_BOSSES[id];
  const p = d.progress;
  const locked = b.playable && !raidUnlocked(p, id);
  const clears = bossClearCount(p, id);
  const { earned, total } = rewardCounts(p, id);
  const clearText = t(
    clears === 1 ? "raid.card.clears.one" : "raid.card.clears.other",
    { n: clears },
  );
  const corner = !b.playable
    ? tag(t("raid.card.soon"))
    : locked
      ? `<span class="ui-tag is-lock">${lockIcon}${esc(t("raid.card.locked"))}</span>`
      : clears
        ? tag(clearText, "ok")
        : tag(t("raid.card.new"), "new");
  const tricks = bossTricks(id).slice(0, 3);
  const label = t("raid.card.label", {
    boss: b.name,
    stars: t(b.stars === 1 ? "raid.stars.one" : "raid.stars.other", {
      n: b.stars,
    }),
    element: elementName(b.element),
    state: locked
      ? t("raid.card.state.locked")
      : !b.playable
        ? t("raid.card.state.soon")
        : clears
          ? clearText
          : t("raid.card.state.new"),
  });
  // Snoozaku's wider painting keeps its nightcap and body inside the gallery
  // card at both sizes. Room banners still use their portrait assets.
  const portrait = raidPortraitImage(id);
  const art =
    id === "somnara"
      ? `<img class="raid-splash-image" src="${cardPicture(id)}" alt="" width="1536" height="1024" decoding="async" loading="lazy">`
      : portrait;
  return `<button type="button" class="rh-card${locked ? " is-locked" : ""}${b.playable ? "" : " is-soon"}" style="--boss:${b.color}" data-raid-card="${id}" aria-label="${esc(label)}"><span class="rh-card-art">${art}</span><span class="rh-card-top">${corner}${stars(b.stars)}</span><span class="rh-card-text"><b class="rh-card-name">${esc(b.name)}</b><small class="ui-note rh-card-line">${esc(elementName(b.element))} · ${esc(bossSignature(id))}</small><span class="rh-card-foot"><span class="rh-tricks" title="${esc(t("raid.card.tricks"))}">${tricks.map((x) => fighterChip(x.character)).join("")}</span><span class="ui-note">${esc(p ? t("raid.card.rewardsOf", { earned, total }) : t("raid.card.rewards", { total }))}</span></span></span></button>`;
}

/* -------------------------------------------------------------- hall */

function hallMarkup(view: RaidView, d: RaidData) {
  const p = d.progress;
  const shown = hallBosses(view.filter, p);
  const filters = chips(
    RAID_FILTERS.map(([id, label, aria]) => ({
      id,
      label,
      selected: view.filter === id,
      attrs: { "aria-label": aria },
    })),
    t("raid.hall.filters"),
    "raid-filter",
  );
  const kicker = p
    ? t("raid.hall.kickerTotals", {
        n: RAID_BOSS_ORDER.length,
        seats: RAID_SEATS,
        rewards: rewardTotal(p),
        clears: p.totalClears ?? p.clears ?? 0,
      })
    : t("raid.hall.kicker", { n: RAID_BOSS_ORDER.length, seats: RAID_SEATS });
  const notes = [
    d.loading
      ? `<p class="ui-note rh-note" role="status">${esc(t("raid.hall.loading"))}</p>`
      : "",
    d.problem
      ? `<p class="ui-note rh-note is-problem" role="status">${esc(t("raid.hall.problem", { problem: d.problem }))}</p>`
      : "",
    !p && !d.loading && !d.problem
      ? `<p class="ui-note rh-note">${esc(t("raid.hall.login"))}</p>`
      : "",
  ].join("");
  // The Spire is the last tile of the hall (all bosses shown).
  const spire = view.filter === "all" ? spireCard(d) : "";
  const grid =
    shown.length || spire
      ? `<div class="ui-grid rh-grid" role="group" aria-label="${esc(t("raid.hall.bosses"))}">${shown.map((id) => bossCard(id, d)).join("")}${spire}</div>`
      : emptyState(
          t("raid.hall.emptyTitle"),
          t("raid.hall.emptyText"),
          button(t("raid.hall.showAll"), {
            size: "s",
            attrs: { "data-raid-filter": "all" },
          }),
        );
  return `<section class="ui-panel rh-room" role="dialog" aria-label="${esc(t("raid.hall.title"))}" data-raid-mode="hall"><header class="ui-panel-head rh-head"><div class="ui-heading"><span class="ui-kicker">${esc(kicker)}</span><h2 class="ui-title">${esc(t("raid.hall.title"))}</h2></div>${filters}${iconButton("cancel", t("lobby.ui.back"), { class: "ui-close", "data-ui-close": true })}</header><div class="ui-panel-body rh-body rh-hall-body" data-raid-region="body"><div class="rh-notes">${notes}</div>${grid}</div></section>`;
}
function rewardTotal(p: RaidProgress) {
  const earned = RAID_BOSS_ORDER.reduce(
    (n, id) => n + rewardCounts(p, id).earned,
    0,
  );
  const total = RAID_REWARDS.filter((r) => r.boss).length;
  return t("raid.hall.rewardTotal", { earned, total });
}

/* -------------------------------------------------------- boss page */

/**
 * Focal points in the wide paintings. Every boss page frames `body`
 * with minimal zoom; `face` keeps the face safely inside the frame.
 * Storm Twins uses the midpoint between the two faces to keep the pair.
 */
export const BOSS_FRAMES: Record<
  RaidBossId,
  { body: [number, number]; face: [number, number]; zoom: number }
> = {
  grumblecrag: { body: [0.47, 0.45], face: [0.54, 0.38125], zoom: 1.04 },
  tidewyrm: { body: [0.62, 0.48], face: [0.65, 0.418594], zoom: 1.04 },
  gloomshade: { body: [0.54, 0.44], face: [0.62, 0.3625], zoom: 1.04 },
  somnara: { body: [0.57, 0.4], face: [0.64, 0.3975], zoom: 1.07 },
  prismatail: { body: [0.475, 0.44], face: [0.675, 0.462969], zoom: 1.04 },
  emberwing: { body: [0.42, 0.39], face: [0.508, 0.3775], zoom: 1.04 },
  "storm-twins": { body: [0.487, 0.43], face: [0.552, 0.456875], zoom: 1.04 },
};
/**
 * The stage: the boss's painting framed vertically on the boss (a poster),
 * its name and how to win over the foot of it. The face stays safely inside the frame.
 */
function stage(id: RaidBossId) {
  const b = RAID_BOSSES[id];
  const f = BOSS_FRAMES[id];
  const art = raidSplashImage(id, true);
  const vars = `--el:${b.color};--cx:${f.body[0]};--cy:${f.body[1]};--fx:${f.face[0]};--fy:${f.face[1]};--fz:${f.zoom}`;
  return `<section class="ui-split-stage rh-stage" style="${vars}" aria-label="${esc(b.name)}"><span class="rh-poster">${art}</span><div class="rh-stage-info"><span class="rh-row">${elementTag(b.element)}${stars(b.stars)}</span><b class="rh-stage-name">${esc(b.name)}</b><small class="ui-note rh-stage-line">${esc(bossEpithet(id))}</small><p class="rh-win"><span class="ui-kicker">${esc(t("raid.stage.howToWin"))}</span><b>${esc(bossSignature(id))}</b></p></div></section>`;
}
function seat(s: RaidSeat, i: number) {
  const sub = s.me
    ? s.leader && i === 0
      ? t("raid.seat.youLeader")
      : t("raid.seat.you")
    : s.leader
      ? t("raid.seat.leader")
      : t("raid.seat.member");
  return `<div class="rh-seat${s.me ? " is-me" : ""}">${fighterChip(s.character, 52)}<b>${esc(s.name)}</b><small class="ui-note">${esc(sub)}</small></div>`;
}
/**
 * A reward: its picture, name, rule and progress. A tap opens its large
 * preview (raidRewardPreview, item-preview.ts): the item playing, the whole
 * rule and what it is. On a desktop the rule is also its tooltip.
 */
function rewardCard(g: RaidGoal, d: RaidData, scope: string) {
  const r = g.reward;
  const stars = d.progress ? frameStars(r.id, bossClears(d.progress)) : 0;
  const art =
    r.slot === "title"
      ? `<span class="rh-title-art" aria-hidden="true">${menuIcon("leaderboard")}</span>`
      : itemPicture(r.id, d.me.character, `${scope}-${r.id}`, 1, stars);
  const rarity =
    r.slot === "title"
      ? ""
      : rarityTag(cosmeticTier(r.id, stars) as RarityName);
  return `<button type="button" class="rh-reward${g.done ? " is-done" : ""}" data-raid-reward="${esc(r.id)}" data-reward-kind="${r.slot === "title" ? "title" : "look"}" aria-haspopup="dialog" title="${esc(rewardGoal(r))}"><span class="rh-reward-art">${art}</span><span class="rh-reward-text"><b>${r.slot === "title" ? titleTag(r.name, titleColorOf(r.name), { fit: true, still: true }) : esc(g.name)}</b><span class="rh-reward-line">${rarity}<small class="ui-note">${esc(g.text)}</small></span>${bar(g.value, g.max, { label: t("raid.rewards.progress", { name: g.name }), color: g.done ? "var(--ui-ok)" : "var(--boss)" })}</span>${g.done ? `<span class="rh-check" role="img" aria-label="${esc(t("raid.rewards.check"))}">${menuIcon("check")}</span>` : ""}</button>`;
}
/**
 * A raid reward's large preview (item-preview.ts): the item, where it comes
 * from, the whole rule, what it is, your progress and whether it is yours.
 * Null for a reward that isn't on this boss's list.
 */
export function raidRewardPreview(
  boss: RaidBossId,
  id: string,
  d: RaidData,
): ItemPreview | null {
  if (!d.progress) return null;
  const g = raidGoals(d.progress, boss).find((x) => x.reward.id === id);
  if (!g) return null;
  const r = g.reward;
  const b = RAID_BOSSES[boss];
  const title = r.slot === "title";
  const stars = title ? 0 : frameStars(r.id, bossClears(d.progress));
  const facts = title ? null : itemFacts(r.id, stars);
  return {
    art: title
      ? { title: r.name, champion: d.me.character, name: d.me.name }
      : { cosmetic: r.id, champion: d.me.character, stars },
    kicker: t("raid.preview.kicker", {
      boss: r.boss ? b.name : t("raid.preview.everyBoss"),
    }),
    name: g.name,
    kind: title ? t("raid.preview.title") : facts!.kind,
    rarity: facts?.rarity,
    facts: [
      {
        label: t("raid.preview.what"),
        text: title ? t("raid.preview.titleWhat") : rewardDescription(r),
      },
      { label: t("raid.preview.how"), text: rewardGoal(r) },
      {
        label: t("raid.preview.where"),
        text: title
          ? t("raid.preview.whereTitle")
          : t("raid.preview.whereLook"),
      },
    ],
    progress:
      g.max > 1 || !g.done
        ? { value: g.value, max: g.max, label: g.text }
        : undefined,
    state: g.done
      ? { key: "owned", text: t("raid.preview.earned") }
      : { key: "locked", text: t("raid.preview.notYet") },
    accent: b.color,
  };
}
function partyTab(view: RaidView, d: RaidData) {
  const b = RAID_BOSSES[view.boss];
  const seats = raidSeats(d);
  const open = Array.from(
    { length: RAID_SEATS - seats.length },
    (_, k) =>
      `<button type="button" class="rh-seat is-open" data-raid-open-seat="${k}"><span class="rh-plus" aria-hidden="true">+</span><b>${esc(t("raid.seat.invite"))}</b><small class="ui-note">${esc(t("raid.seat.open"))}</small></button>`,
  ).join("");
  const friends =
    d.friends === null
      ? `<p class="ui-note">${esc(t("raid.party.loadingFriends"))}</p>`
      : (() => {
          const list = d.friends
            .filter((f) => f.online && !d.party.some((s) => s.id === f.id))
            .slice(0, 6);
          if (!list.length)
            return `<p class="ui-note rh-nofriends">${esc(t("raid.party.noFriends"))} ${button(t("raid.party.friends"), { size: "s", icon: "friends", attrs: { "data-raid-friends": true } })}</p>`;
          return list
            .map((f) => {
              const invited =
                view.invited.includes(f.id) || !!d.invited?.includes(f.id);
              const can = canInvite(f, d);
              const c = (
                f.fighter && Object.hasOwn(CHARACTERS, f.fighter)
                  ? f.fighter
                  : "voltkit"
              ) as CharacterId;
              return `<div class="ui-row rh-friend">${avatar(fighterAvatar(c, `rh-friend-${f.id}`), { element: CHARACTERS[c].element, status: presenceOf(f), size: 36 })}<span class="ui-row-main"><b>${esc(f.name)}</b><small>${esc(friendStatus(f))}</small></span><span class="ui-row-acts">${button(t(invited ? "raid.party.invited" : "raid.party.invite"), { size: "s", kind: can && !invited ? "primary" : "default", icon: invited ? "check" : "add-friend", disabled: !can || invited, attrs: { "data-raid-invite": f.id, "aria-label": t(invited ? "raid.party.invitedName" : "raid.party.inviteName", { name: f.name }) } })}</span></div>`;
            })
            .join("");
        })();
  // Every fighter with a trick here: a tall screen shows them all; a short
  // one scrolls. The rewards have their own tab (owner, 5 Nov).
  const tricks = bossTricks(view.boss);
  return `<div class="rh-seats" role="group" aria-label="${esc(t("raid.party.label"))}">${seats.map(seat).join("")}${open}</div>
<div class="rh-invites" data-raid-invites><span class="ui-kicker">${esc(t("raid.party.invite"))}</span><div class="rh-friends">${friends}</div></div>
<p class="ui-note rh-status" role="status">${esc(view.status)}</p>
<div class="rh-section"><h3 class="ui-h">${esc(t("raid.picks.title"))}</h3><small class="ui-note">${esc(t("raid.picks.note", { boss: b.name }))}</small></div>
<div class="rh-picks">${tricks.map((x) => `<div class="rh-pick">${fighterChip(x.character, 40)}<span><b>${esc(CHARACTERS[x.character].name)}</b><small class="ui-note">${esc(t("raid.picks.line", { skill: x.skill, text: x.text }))}</small></span></div>`).join("")}</div>
<div class="rh-section rh-strip-head"><h3 class="ui-h">${esc(t("raid.attacks.title"))}</h3><small class="ui-note">${esc(t("raid.attacks.note"))}</small></div>
<div class="rh-strip" role="group" aria-label="${esc(t("raid.attacks.label", { boss: b.name }))}">${raidAttacksOf(
    view.boss,
  )
    .map(
      (a) =>
        `<button type="button" class="rh-attack is-mini" data-raid-attack-go="${a}" aria-label="${esc(t("raid.attacks.mini", { name: attackName(a), summary: attackSummary(a) }))}" title="${esc(attackSummary(a))}"><span class="rh-attack-icon" aria-hidden="true">${attackIcon(a)}</span><span class="rh-attack-text"><b>${esc(attackName(a))}</b></span></button>`,
    )
    .join("")}</div>`;
}
/** A boss attack's illustrated icon (every Hub attack has one). */
const attackIcon = (a: RaidAttack) => bossAttackArt(a) ?? "";
/** Attacks, like a champion's Skills tab: the picked one large, then a row each. */
function attacksTab(view: RaidView) {
  const b = RAID_BOSSES[view.boss];
  const pick = shownAttack(view);
  const big = pick
    ? `<div class="rh-attack-big" aria-live="polite"><span class="rh-attack-art">${attackIcon(pick)}</span><span class="rh-attack-big-text"><b class="ui-h">${esc(attackName(pick))}</b><p class="ui-note">${esc(attackSummary(pick))}</p><p class="rh-attack-tip"><span class="ui-kicker">${esc(t("raid.attacks.howTo"))}</span>${esc(attackTip(pick))}</p></span></div>`
    : "";
  return `${big}<div class="rh-attacks" role="group" aria-label="${esc(t("raid.attacks.label", { boss: b.name }))}">${raidAttacksOf(
    view.boss,
  )
    .map(
      (a) =>
        `<button type="button" class="rh-attack" data-raid-attack="${a}" aria-pressed="${a === pick}"><span class="rh-attack-icon" aria-hidden="true">${attackIcon(a)}</span><span class="rh-attack-text"><b>${esc(attackName(a))}</b><small>${esc(attackSummary(a))}</small></span></button>`,
    )
    .join("")}</div>`;
}
function rewardsTab(view: RaidView, d: RaidData) {
  const b = RAID_BOSSES[view.boss];
  if (!b.playable)
    return `<p class="ui-note">${esc(t("raid.rewards.soon"))}</p>`;
  if (!d.progress)
    return `<p class="ui-note">${esc(d.loading ? t("raid.rewards.loading") : t("raid.rewards.login"))}</p>`;
  const goals = raidGoals(d.progress, view.boss);
  const { earned, total } = rewardCounts(d.progress, view.boss);
  return `<div class="rh-section"><h3 class="ui-h">${esc(t("raid.rewards.earned", { earned, total }))}</h3>${button(t("raid.rewards.wardrobe"), { size: "s", icon: "wardrobe", attrs: { "data-raid-wardrobe": true } })}</div><p class="ui-note">${esc(t("raid.rewards.note"))}</p><div class="rh-rewards is-all">${[
    // Looks first, then titles (on a phone they sit three a row).
    ...goals.filter((g) => g.reward.slot !== "title"),
    ...goals.filter((g) => g.reward.slot === "title"),
  ]
    .map((g) => rewardCard(g, d, "rh-all"))
    .join("")}</div>`;
}
function guideTab(view: RaidView) {
  const b = RAID_BOSSES[view.boss];
  if (!b.playable)
    return `<p>${esc(bossBlurb(view.boss))}</p><p class="ui-note"><b>${esc(t("raid.guide.soon"))}</b> ${esc(t("raid.guide.soonText"))}</p>`;
  return `<p class="rh-blurb">${esc(bossBlurb(view.boss))}</p><div class="rh-section"><h3 class="ui-h">${esc(t("raid.guide.chapters"))}</h3></div><ol class="rh-chapters">${raidChapterLines(
    view.boss,
  )
    .map(
      (c) =>
        `<li><b>${esc(c.name)}</b><small class="ui-note">${esc(c.objective)}</small></li>`,
    )
    .join(
      "",
    )}</ol><div class="rh-section"><h3 class="ui-h">${esc(t("raid.guide.tricks"))}</h3></div><div class="rh-picks is-all">${bossTricks(
    view.boss,
  )
    .map(
      (x) =>
        `<div class="rh-pick">${fighterChip(x.character, 40)}<span><b>${esc(t("raid.picks.guideName", { fighter: CHARACTERS[x.character].name, skill: x.skill }))}</b><small class="ui-note">${esc(x.text)}</small></span></div>`,
    )
    .join(
      "",
    )}</div><p class="ui-note rh-rules">${esc(t(soloRevives(view.boss) ? "raid.guide.rules.revive" : "raid.guide.rules.noRevive"))}</p>`;
}
function bossMarkup(view: RaidView, d: RaidData) {
  const b = RAID_BOSSES[view.boss];
  const s = startState(view, d);
  const tabRow = tabs(
    RAID_TABS.map(([id, label]) => ({
      id,
      label,
      selected: view.tab === id,
    })),
    b.name,
    "raid-tab",
  );
  const body = {
    party: () => partyTab(view, d),
    attacks: () => attacksTab(view),
    rewards: () => rewardsTab(view, d),
    guide: () => guideTab(view),
  }[view.tab]();
  const mode = segmented(
    [
      {
        id: "solo",
        label: t("raid.play.solo"),
        selected: s.play === "solo",
        attrs: s.soloLocked
          ? { disabled: true, title: t("raid.play.soloLocked") }
          : {},
      },
      {
        id: "party",
        label: t("raid.play.party"),
        selected: s.play === "party",
      },
    ],
    t("raid.play.label"),
    "raid-play",
  );
  const foot = actionBar(
    s.ok
      ? `${mode}<small class="ui-note rh-foot-note${s.warn ? " is-warning" : ""}">${esc(s.note)}</small>`
      : `<small class="ui-note rh-foot-note is-reason" role="status">${esc(s.reason)}</small>`,
    actions(
      button(t("raid.start"), {
        icon: "battle",
        kind: "primary",
        disabled: !s.ok,
        attrs: { "data-raid-start": s.play },
      }),
    ),
  );
  return `<section class="ui-panel is-split rh-room" role="dialog" aria-label="${esc(b.name)}" data-raid-mode="boss" data-raid-boss="${view.boss}" style="--boss:${b.color}">${stage(view.boss)}<div class="ui-split-main"><header class="ui-panel-head rh-head">${button(t("raid.filter.all.label"), { size: "s", icon: "back", attrs: { "data-raid-back": true } })}<span class="rh-head-gap" aria-hidden="true"></span>${iconButton("cancel", t("lobby.ui.back"), { class: "ui-close", "data-ui-close": true })}</header>${tabRow}<div class="ui-panel-body rh-body" data-raid-region="body" data-tab="${view.tab}">${view.tab === "guide" ? "" : `<p class="ui-note rh-lede">${esc(bossBlurb(view.boss))}</p>`}${body}</div>${foot}</div></section>`;
}

/** The whole screen: the hall, or one boss's page. */
export function raidMarkup(view: RaidView, d: RaidData) {
  return view.mode === "hall"
    ? hallMarkup(view, d)
    : view.mode === "spire"
      ? spireMarkup(view, d)
      : bossMarkup(view, d);
}
