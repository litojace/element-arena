/**
 * The Journey (UI remodel step 4, docs/ui-remodel/PLAN.md): a panel inside
 * the Lobby with three tabs. Markup and rules only (no DOM);
 * screens/journey.ts wires it up.
 *
 * - Season: one banner (level ring, the season and its tier, XP to the next
 *   tier, the season's countdown and the Daily Spark); the season road,
 *   scrolling sideways, cosmetic tiers larger than coin tiers and the next
 *   tier lit; the weekly goals with their reset; a short level road.
 * - Levels: every level milestone, earned or not, and how XP is earned.
 * - Weekly arcade: this week's event; the three ways to play it.
 *
 * A reward you pick (a cosmetic tier or level reward) shows in the action
 * bar, where you equip it once it is yours. Every countdown is the server's
 * clock (serverNow, Pacific days as the server keeps them).
 */
import type { CharacterId } from "@arena/shared";
import {
  DAILY_SPARK_XP,
  LEVEL_MILESTONES,
  MAX_PLAYER_LEVEL,
  SEASON_TIER_COINS,
  WEEKLY_GOALS,
  levelCoins,
  milestoneCoins,
  playerLevel,
  seasonReward,
  seasonRules,
  seasonTheme,
  sparkLeft,
  type Journey,
} from "../../../../packages/shared/src/journey";
import {
  ARCADE_EVENTS,
  arcadeWeek,
} from "../../../../packages/shared/src/arcade";
import type { RaidLoadout } from "../../../../packages/shared/src/raid";
import {
  PVP_XP,
  RAID_XP,
  type Economy,
} from "../../../../packages/shared/src/shop";
import { coinIcon, menuIcon } from "../menu-icons";
import { itemFacts, type ItemPreview } from "../item-preview";
import { countdownWords, itemPicture, picksCountdown } from "../shop-ui";
import { t, translated } from "../i18n";
import { titleColorOf } from "../title-colors";
import { titleTag } from "../title-tag";
import {
  arcadeName,
  milestoneWords,
  rewardItem,
  seasonLook,
  titleName,
} from "../cosmetic-names";
import { retryButton } from "../ui/retry-button";
import { nextPacificWeekAt, seasonEndsAt, serverDay } from "../ui/countdown";
import { serverNow } from "../server-clock";
import {
  actionBar,
  actions,
  bar,
  button,
  esc,
  panelHead,
  ring,
  tabs,
  timer,
} from "../ui/components";

export type JourneyTab = "season" | "levels" | "arcade";
export const JOURNEY_TABS: [JourneyTab, string][] = [
  ["season", "Season"],
  ["levels", "Levels"],
  ["arcade", "Weekly arcade"],
];

/** Time left until `endsAt`, in the player's language ("28 d 6 h"). */
const timeTo = (endsAt: number, now = serverNow()) =>
  countdownWords(endsAt - now);

/** A countdown; within its last hour it is marked `is-soon` (Poster reads
 * it in the urgent red, docs/ui-themes.md "Text colour"). */
const countdownTimer = (text: string, endsAt: number, now = serverNow()) => {
  const html = timer(text);
  return endsAt - now < 3_600_000
    ? html.replace('class="ui-timer"', 'class="ui-timer is-soon"')
    : html;
};

/** Season XP each weekly goal pays (the server's amount). */
export const WEEKLY_GOAL_XP = 250;

export interface JourneyView {
  tab: JourneyTab;
  /** The reward shown in the action bar (a journey item id). */
  selected: string | null;
  /** An equip on its way (the item id). */
  equipping: string | null;
  /** The last equip's problem, if any. */
  status: string;
}
export interface JourneyData {
  economy: Economy | null;
  /** What you wear now (the raid appearance loadout). */
  look: RaidLoadout;
  /** The fighter rewards are pictured on. */
  champion: CharacterId;
  loading?: boolean;
  problem?: string;
}

export const journeyView = (tab: JourneyTab = "season"): JourneyView => ({
  tab,
  selected: null,
  equipping: null,
  status: "",
});

/* --------------------------------------------------------------- rules */

/** This season: its id (from the server; else today's month), rules, tier. */
export function seasonState(j: Journey | undefined, now?: number) {
  const s = j?.season;
  const id = s?.id ?? serverDay(now).slice(0, 7);
  const rules = seasonRules(s);
  const xp = Math.max(0, s?.xp ?? 0);
  const tier = Math.min(rules.tiers, Math.floor(xp / rules.tierXp));
  const into = tier >= rules.tiers ? rules.tierXp : xp - tier * rules.tierXp;
  return {
    id,
    rules,
    xp,
    tier,
    into,
    theme: seasonLook(seasonTheme(id)),
  };
}
/** Every tier of the season road, in order. */
export function seasonRoad(j: Journey | undefined, now?: number) {
  const s = seasonState(j, now);
  return Array.from({ length: s.rules.tiers }, (_, i) => {
    const n = i + 1;
    const reward = seasonReward(n, s.id, s.rules);
    return {
      tier: n,
      item: reward.item,
      coins: reward.coins,
      xp: n * s.rules.tierXp,
      state:
        n <= s.tier
          ? ("got" as const)
          : n === s.tier + 1
            ? ("next" as const)
            : ("lock" as const),
    };
  });
}
/** Level milestones from your next level on (the short level road). */
export function nextMilestones(level: number, count = 4) {
  return LEVEL_MILESTONES.filter((m) => m.level > level).slice(0, count);
}
/** Where a journey item comes from, in words ("Level 55", "Season tier 12"). */
export function itemSource(id: string, j: Journey | undefined) {
  const level = LEVEL_MILESTONES.find((m) => m.item === id)?.level;
  if (level)
    return {
      kind: "level" as const,
      at: level,
      label: t("progress.journey.level", { level }),
    };
  const tier = seasonRoad(j).find((t) => t.item === id)?.tier;
  if (tier)
    return {
      kind: "season" as const,
      at: tier,
      label: t("progress.journey.source.season", { tier }),
    };
  return {
    kind: "season" as const,
    at: 0,
    label: t("progress.journey.source.earlier"),
  };
}
/** The reward picked first: the next one to earn on this tab, else the last. */
export function defaultPick(tab: JourneyTab, e: Economy | null) {
  const j = e?.journey;
  if (tab === "levels") {
    const level = j ? playerLevel(j.xp).level : 1;
    const items = LEVEL_MILESTONES.filter((m) => m.item);
    return (items.find((m) => m.level > level) ?? items[items.length - 1]).item;
  }
  const road = seasonRoad(j).filter((t) => t.item);
  return (
    (road.find((t) => t.state !== "got") ?? road[road.length - 1])?.item ?? null
  );
}
/** Can you wear it (owned), and are you wearing it? */
export function itemState(id: string, d: JourneyData) {
  const item = rewardItem(id)!;
  const owned = !!d.economy?.owned.includes(id);
  return { item, owned, worn: !!item && d.look[item.slot] === id };
}

/* -------------------------------------------------------------- pieces */

const num = (n: number) => n.toLocaleString("en-US");
/** "Season frame", "Season colors"…: a season cosmetic's kind, by slot. */
const seasonSlot = (slot: string) =>
  translated(`progress.journey.slot.${slot}`, `Season ${slot}`);
const crown = `<svg class="journey-crown" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 29h24l-2-15-6 6-4-10-4 10-6-6z" fill="var(--ui-accent)"/><path d="M9 33h22" stroke="var(--ui-accent)" stroke-width="2.5" stroke-linecap="round"/></svg>`;
const picture = (id: string, d: JourneyData, scope: string) =>
  itemPicture(id, scope);

function spark(j: Journey | undefined) {
  if (!j?.spark) return "";
  const left = sparkLeft(j);
  return `<div class="journey-banner-spark${left ? "" : " is-spent"}"><span class="ui-kicker">${t("progress.journey.spark")}</span><b class="ui-num">${left ? `${num(left)} XP` : t("progress.journey.spark.usedUp")}</b><small class="ui-note">${t(left ? "progress.journey.spark.left" : "progress.journey.spark.spent", { time: esc(picksCountdown()) })}</small></div>`;
}

function banner(tab: "season" | "levels", d: JourneyData) {
  const j = d.economy?.journey;
  const p = playerLevel(j?.xp ?? 0);
  const s = seasonState(j);
  const levelRing = ring(
    p.percent,
    100,
    `<span class="journey-ring-text"><b class="ui-num">${p.level}</b><small>${t("progress.journey.ring.level")}</small></span>`,
    {
      label: t("progress.journey.ring.label", {
        level: p.level,
        percent: Math.round(p.percent),
      }),
      color: "var(--season)",
    },
  );
  const main =
    tab === "season"
      ? `<span class="journey-row"><b class="ui-h">${esc(s.theme.name)}</b><span class="ui-num journey-tier-count">${t("progress.journey.tierCount", { tier: s.tier, tiers: s.rules.tiers })}</span></span>${bar(s.into, s.rules.tierXp, { label: t("progress.journey.tierProgress"), color: "linear-gradient(90deg, var(--season), var(--season-2))", thick: true })}<span class="journey-row"><small class="ui-note">${s.tier >= s.rules.tiers ? t("progress.journey.allTiers", { tiers: s.rules.tiers }) : t("progress.journey.toTier", { into: num(s.into), need: num(s.rules.tierXp), next: s.tier + 1 })}</small>${countdownTimer(t("progress.journey.endsIn", { time: timeTo(seasonEndsAt(s.id)) }), seasonEndsAt(s.id))}</span>`
      : (() => {
          const next = nextMilestones(p.level, 1)[0];
          return `<span class="journey-row"><b class="ui-h">${p.level === MAX_PLAYER_LEVEL ? titleTag("Element Master", titleColorOf("Element Master"), { fit: true, still: true }) : t("progress.journey.nextAdventure")}</b><span class="ui-num journey-tier-count">${p.needed ? `${num(p.into)} / ${num(p.needed)} XP` : t("progress.journey.maxLevel")}</span></span>${bar(p.percent, 100, { label: t("progress.journey.playerLevelProgress", { level: p.level }), color: "var(--ui-accent)", thick: true })}<span class="journey-row"><small class="ui-note">${next ? t("progress.journey.nextMilestone", { level: next.level, names: milestoneWords(next).map(esc).join(" + ") }) : t("progress.journey.allMilestones")}</small></span>`;
        })();
  return `<div class="journey-banner">${levelRing}<div class="journey-banner-main">${main}</div>${spark(j)}</div>`;
}

function seasonTier(
  tier: ReturnType<typeof seasonRoad>[number],
  view: JourneyView,
  d: JourneyData,
) {
  const tick =
    tier.state === "got"
      ? `<b class="journey-tick" aria-hidden="true">${menuIcon("check")}</b>`
      : "";
  const state =
    tier.state === "got"
      ? t("progress.journey.tier.earned")
      : tier.state === "next"
        ? t("progress.journey.tier.next")
        : `${num(tier.xp)} XP`;
  if (!tier.item)
    return `<div class="journey-tier is-${tier.state}" role="listitem" aria-label="${t("progress.journey.tier.coinsLabel", { tier: tier.tier, coins: SEASON_TIER_COINS, state })}"><small class="ui-num">${tier.tier}</small><span class="journey-tier-art">${coinIcon()}</span><em>${t("progress.journey.tier.coins", { coins: tier.coins })}</em>${tick}</div>`;
  const item = rewardItem(tier.item)!;
  return `<div role="listitem" class="journey-tier-slot"><button type="button" class="journey-tier is-big is-${tier.state}" data-journey-item="${tier.item}" aria-pressed="${view.selected === tier.item}" aria-haspopup="dialog" aria-label="${t("progress.journey.tier.itemLabel", { tier: tier.tier, name: esc(item.name), state })}"><small class="ui-num">${tier.tier}</small><span class="journey-tier-art">${picture(tier.item, d, `jt-${tier.item}`)}</span><em>${esc(seasonSlot(item.slot))}</em>${tick}</button></div>`;
}

function goals(j: Journey | undefined) {
  const s = j?.season;
  return WEEKLY_GOALS.map((g) => {
    const done = !!s?.completed.includes(g.id);
    const n = Math.min(g.target, s?.goals[g.id] ?? 0);
    const text = translated(`progress.journey.goal.${g.id}`, g.text);
    return `<div class="journey-goal${done ? " is-done" : ""}"><span class="journey-row"><b>${esc(text)}</b><span class="ui-num">${n}/${g.target}</span></span>${bar(n, g.target, { label: text, color: done ? "var(--ui-ok)" : "var(--season)" })}<small class="ui-note">${t(done ? "progress.journey.goal.paid" : "progress.journey.goal.xp", { xp: WEEKLY_GOAL_XP })}</small></div>`;
  }).join("");
}

function milestoneRow(
  m: (typeof LEVEL_MILESTONES)[number],
  first: boolean,
  view: JourneyView,
  d: JourneyData,
) {
  // A milestone that pays coins once (Lv 25, Lv 70): its gold coins, no dialog.
  const coins = milestoneCoins(m);
  if (coins)
    return `<div class="journey-lvl is-coins${first ? " is-next" : ""}"><span class="journey-lvl-art">${coinIcon()}</span><span class="journey-lvl-text"><small class="ui-note">${t("progress.journey.level", { level: m.level })}</small><b>${t("progress.journey.tier.coins", { coins: num(coins) })}</b></span></div>`;
  const art = m.item ? picture(m.item, d, `jl-${m.item}`) : crown;
  const name = m.item
    ? rewardItem(m.item)!.name
    : t("progress.journey.titleName", { title: titleName(m.title ?? "") });
  const inner = `<span class="journey-lvl-art">${art}</span><span class="journey-lvl-text"><small class="ui-note">${t("progress.journey.level", { level: m.level })}</small><b>${esc(name)}</b></span>`;
  return m.item
    ? `<button type="button" class="journey-lvl${first ? " is-next" : ""}" data-journey-item="${m.item}" aria-pressed="${view.selected === m.item}" aria-haspopup="dialog">${inner}</button>`
    : `<button type="button" class="journey-lvl${first ? " is-next" : ""}" data-journey-title="${m.level}" aria-haspopup="dialog">${inner}</button>`;
}

function levelRoad(view: JourneyView, d: JourneyData) {
  const j = d.economy?.journey;
  const p = playerLevel(j?.xp ?? 0);
  const upcoming = nextMilestones(p.level);
  const coins = levelCoins(Math.min(MAX_PLAYER_LEVEL, p.level + 1));
  const road = t("progress.journey.levelRoad");
  return `<section class="journey-levelroad" aria-label="${road}"><div class="journey-section"><h3 class="ui-h">${road}</h3><small class="ui-note">${t("progress.journey.coinsEveryLevel", { coins })}</small></div><div class="journey-lvl-now"><span class="journey-row"><b>${p.needed ? t("progress.journey.levelStep", { level: p.level, next: p.level + 1 }) : t("progress.journey.level", { level: p.level })}</b><span class="ui-num">${p.needed ? `${num(p.into)} / ${num(p.needed)} XP` : t("progress.journey.max")}</span></span>${bar(p.percent, 100, { label: t("progress.journey.levelProgress", { level: p.level }) })}</div>${upcoming.length ? upcoming.map((m, i) => milestoneRow(m, i === 0, view, d)).join("") : `<p class="ui-note">${t("progress.journey.allLevelRewards")}</p>`}</section>`;
}

function notice(d: JourneyData) {
  // Loaded without its journey: the same as not loaded.
  const problem =
    d.problem ||
    (d.economy && !d.economy.journey ? t("welcome.journey.unavailable") : "");
  if (problem)
    return `<div class="journey-notice" role="status"><span>${esc(problem)}</span>${retryButton("data-journey-retry")}</div>`;
  return "";
}

function seasonBody(view: JourneyView, d: JourneyData) {
  const j = d.economy?.journey;
  const s = seasonState(j);
  const road = seasonRoad(j);
  const weekly = t("progress.journey.weeklyGoals");
  return `${notice(d)}${banner("season", d)}<div class="journey-section"><h3 class="ui-h">${t("progress.journey.seasonRoad")}</h3><small class="ui-note">${t("progress.journey.seasonRoadNote", { tiers: s.rules.tiers, cosmetics: s.rules.itemTiers.length, coins: SEASON_TIER_COINS })}</small></div><div class="journey-road" role="list" aria-label="${t("progress.journey.seasonRoadLabel", { tier: s.tier, tiers: s.rules.tiers })}" tabindex="0" data-journey-road>${road.map((tier) => seasonTier(tier, view, d)).join("")}</div><div class="journey-two"><section aria-label="${weekly}"><div class="journey-section journey-goals-head"><h3 class="ui-h">${weekly}</h3><small class="ui-note journey-goal-xp">${t("progress.journey.goalXpEach", { xp: WEEKLY_GOAL_XP })}</small>${countdownTimer(t("progress.journey.resetsIn", { time: timeTo(nextPacificWeekAt()) }), nextPacificWeekAt())}</div><div class="journey-goals">${goals(j)}</div></section>${levelRoad(view, d)}</div><p class="ui-note">${t("progress.journey.seasonNote")}</p>`;
}

function levelsBody(view: JourneyView, d: JourneyData) {
  const j = d.economy?.journey;
  const level = j ? playerLevel(j.xp).level : 0;
  const tile = (
    m: (typeof LEVEL_MILESTONES)[number],
    kind: "title" | "item" | "coins",
  ) => {
    const earned = level >= m.level;
    const cls = `journey-prize${earned ? " is-earned" : ""}${kind === "title" ? " is-title" : ""}`;
    const state = `<em>${t(earned ? "progress.journey.prize.earned" : kind === "title" ? "progress.journey.prize.title" : "progress.journey.prize.reward")}</em>`;
    const at = t("progress.journey.level", { level: m.level });
    if (kind === "coins")
      return `<div class="${cls} is-coins"><span class="journey-prize-art">${coinIcon()}</span><small>${at}</small><b>${t("progress.journey.tier.coins", { coins: num(milestoneCoins(m)) })}</b>${state}</div>`;
    if (kind === "title")
      return `<button type="button" class="${cls}" data-journey-title="${m.level}" aria-haspopup="dialog"><span class="journey-prize-art">${crown}</span><small>${at}</small><b>${titleTag(m.title!, titleColorOf(m.title!), { fit: true, still: true })}</b>${state}</button>`;
    const item = rewardItem(m.item!)!;
    return `<button type="button" class="${cls}" data-journey-item="${m.item}" aria-pressed="${view.selected === m.item}" aria-haspopup="dialog"><span class="journey-prize-art">${picture(m.item!, d, `jr-${m.item}`)}</span><small>${at}</small><b>${esc(item.name)}</b>${state}</button>`;
  };
  const rewards = LEVEL_MILESTONES.flatMap((m) => [
    ...(m.title ? [tile(m, "title")] : []),
    ...(m.item ? [tile(m, "item")] : []),
    ...(milestoneCoins(m) ? [tile(m, "coins")] : []),
  ]).join("");
  // The rules come after the road: above it they took the room of a row of
  // milestones on a phone, whose first row was cut by the bar under it.
  return `${notice(d)}${banner("levels", d)}<div class="journey-section"><h3 class="ui-h">${t("progress.journey.levelRoad")}</h3><small class="ui-note">${t("progress.journey.milestonesTo", { n: LEVEL_MILESTONES.length, max: MAX_PLAYER_LEVEL })}</small></div><div class="journey-prizes" role="group" aria-label="${t("progress.journey.levelRewards")}">${rewards}</div><details class="journey-earn"><summary>${t("progress.journey.howToEarn")}</summary><p>${t(
    "progress.journey.earn.xp",
    {
      spark: DAILY_SPARK_XP,
      win: PVP_XP.win,
      loss: PVP_XP.loss,
      ffa: PVP_XP.ffaRound,
      bot: PVP_XP.bot,
      one: RAID_XP.clear[0],
      two: RAID_XP.clear[1],
      three: RAID_XP.clear[2],
      full: RAID_XP.fullPerDay,
      phase: RAID_XP.tryPerPhase,
    },
  )}</p><p>${t("progress.journey.earn.rules")}</p></details><p class="ui-note">${t("progress.journey.levelsNote", { max: MAX_PLAYER_LEVEL })}</p>`;
}

/** This week's arcade (it changes on Monday, Pacific time). */
export function arcadeNow(now?: number) {
  const week = arcadeWeek(serverDay(now));
  return { ...week, event: ARCADE_EVENTS[week.id] };
}

function arcadeBody() {
  const a = arcadeNow();
  const motto =
    a.id === "crown-chase"
      ? t("progress.journey.arcade.motto.crown-chase")
      : a.id === "meteor-mayhem"
        ? t("progress.journey.arcade.motto.meteor-mayhem")
        : t("progress.journey.arcade.motto.ultimate-overload");
  const text = translated(`progress.journey.arcade.${a.id}.text`, a.event.text);
  const tip = translated(`progress.journey.arcade.${a.id}.tip`, a.event.tip);
  return `<section class="journey-arcade" style="--arcade:${a.event.color}"><div class="journey-arcade-text"><span class="ui-kicker">${t("progress.journey.arcade.kicker")}</span><h3 class="ui-title">${esc(arcadeName(a.id))}</h3><p>${esc(text)}</p>${countdownTimer(t("progress.journey.endsIn", { time: timeTo(nextPacificWeekAt()) }), nextPacificWeekAt())}</div><div class="journey-arcade-art" aria-hidden="true"><span>✦</span><b>${motto}</b></div></section><div class="journey-arcade-cards"><article><h3 class="ui-h">${t("progress.journey.arcade.move")}</h3><p>${esc(tip)}</p></article><article><h3 class="ui-h">${t("progress.journey.arcade.way")}</h3><p>${t("progress.journey.arcade.wayText")}</p></article></div>`;
}

/* ------------------------------------------------------------ previews */

/**
 * A Journey reward's large preview (item-preview.ts): the item, where it is
 * earned, how far you are, and whether it is yours. Equip is the screen's
 * to add (journey.ts).
 */
export function journeyItemPreview(id: string, d: JourneyData): ItemPreview {
  const item = rewardItem(id)!;
  const facts = itemFacts(id);
  const { owned, worn } = itemState(id, d);
  const j = d.economy?.journey;
  const source = itemSource(id, j);
  const p = playerLevel(j?.xp ?? 0);
  const s = seasonState(j);
  const reached =
    source.kind === "level" ? p.level >= source.at : s.tier >= source.at;
  const progress =
    owned || !source.at
      ? undefined
      : source.kind === "level"
        ? {
            value: p.level,
            max: source.at,
            label: t("progress.journey.preview.yourLevel"),
          }
        : {
            value: s.xp,
            max: source.at * s.rules.tierXp,
            label: t("progress.journey.preview.seasonXp"),
          };
  const how =
    source.kind === "level"
      ? t("progress.journey.preview.howLevel", { level: source.at })
      : source.at
        ? t("progress.journey.preview.howSeason", {
            tier: source.at,
            season: s.theme.name,
            xp: num(source.at * s.rules.tierXp),
          })
        : t("progress.journey.preview.howEarlier");
  return {
    art: { cosmetic: id, champion: d.champion },
    kicker:
      source.kind === "level"
        ? t("progress.journey.preview.levelKicker", { source: source.label })
        : source.at
          ? t("progress.journey.preview.seasonKicker", { tier: source.at })
          : t("progress.journey.preview.seasonKickerOld", {
              source: source.label,
            }),
    name: item?.name ?? facts.name,
    kind: facts.kind,
    rarity: facts.rarity,
    facts: [
      {
        label: t("progress.journey.preview.whatItIs"),
        text: facts.description,
      },
      { label: t("progress.journey.preview.howToEarn"), text: how },
    ],
    progress,
    state: worn
      ? { key: "worn", text: t("progress.journey.state.wearing") }
      : owned
        ? { key: "owned", text: t("progress.journey.state.owned") }
        : reached
          ? { key: "claimable", text: t("progress.journey.state.claimable") }
          : { key: "locked", text: t("progress.journey.state.locked") },
    accent: source.kind === "season" ? "var(--season)" : undefined,
  };
}

/** A level title's large preview: the title, its level, and yours or not. */
export function journeyTitlePreview(
  level: number,
  d: JourneyData,
): ItemPreview | null {
  const m = LEVEL_MILESTONES.find((x) => x.level === level && x.title);
  if (!m?.title) return null;
  const p = playerLevel(d.economy?.journey?.xp ?? 0);
  const earned = p.level >= m.level;
  return {
    art: { title: m.title, champion: d.champion },
    kicker: t("progress.journey.preview.levelKicker", {
      source: t("progress.journey.level", { level: m.level }),
    }),
    name: titleName(m.title),
    kind: t("progress.journey.prize.title"),
    facts: [
      {
        label: t("progress.journey.preview.whatItIs"),
        text: t("progress.journey.preview.titleWhat"),
      },
      {
        label: t("progress.journey.preview.howToEarn"),
        text: t("progress.journey.preview.howLevel", { level: m.level }),
      },
      {
        label: t("progress.journey.preview.titleWhere"),
        text: t("progress.journey.preview.titleWhereText"),
      },
    ],
    progress: earned
      ? undefined
      : {
          value: p.level,
          max: m.level,
          label: t("progress.journey.preview.yourLevel"),
        },
    state: earned
      ? { key: "owned", text: t("progress.journey.state.earned") }
      : { key: "locked", text: t("progress.journey.state.locked") },
  };
}

/* ---------------------------------------------------------- action bar */

function rewardFoot(view: JourneyView, d: JourneyData) {
  const id = view.selected;
  const item = id ? rewardItem(id) : undefined;
  if (!id || !item)
    return actionBar(
      `<span class="ui-note">${t("progress.journey.foot.pick")}</span>`,
      actions(
        button(t("progress.journey.wardrobe"), {
          icon: "wardrobe",
          attrs: { "data-journey-wardrobe": true },
        }),
        button(t("progress.journey.equip"), {
          kind: "ok",
          icon: "check",
          disabled: true,
        }),
      ),
    );
  const { owned, worn } = itemState(id, d);
  const j = d.economy?.journey;
  const source = itemSource(id, j);
  const line = owned
    ? t("progress.journey.foot.line", {
        source: source.label,
        state: t(
          worn
            ? "progress.journey.state.wearing"
            : "progress.journey.state.owned",
        ),
      })
    : source.kind === "level"
      ? t("progress.journey.foot.line", {
          source: source.label,
          state: t(
            playerLevel(j?.xp ?? 0).level >= source.at
              ? "progress.journey.foot.arriving"
              : "progress.journey.foot.keepLevelling",
          ),
        })
      : t("progress.journey.foot.seasonXp", {
          source: source.label,
          xp: num(source.at * seasonState(j).rules.tierXp),
        });
  const busy = view.equipping === id;
  const label = worn
    ? t("progress.journey.equipped")
    : owned
      ? busy
        ? t("progress.journey.equipping")
        : t("progress.journey.equip")
      : t("progress.journey.state.locked");
  return actionBar(
    `<span class="journey-foot-art">${picture(id, d, "journey-foot")}</span><span class="journey-foot-text"><b class="ui-h">${esc(item.name)}</b><small class="ui-note">${esc(line)}</small><small class="journey-status" role="status">${esc(view.status)}</small></span>`,
    actions(
      button(t("progress.journey.wardrobe"), {
        icon: "wardrobe",
        attrs: { "data-journey-wardrobe": true },
      }),
      button(label, {
        kind: owned ? "ok" : "default",
        icon: owned ? "check" : "lock",
        disabled: !owned || worn || view.equipping !== null,
        attrs: { "data-journey-equip": id },
      }),
    ),
  );
}

function arcadeFoot() {
  const a = arcadeNow();
  return actionBar(
    `<span class="journey-foot-text"><b class="ui-h">${esc(arcadeName(a.id))}</b><small class="ui-note">${t("progress.journey.arcade.footNote")}</small></span>`,
    actions(
      button(t("progress.journey.arcade.duel"), {
        icon: "battle",
        attrs: { "data-journey-play": "arcade-duel" },
      }),
      button(t("progress.journey.arcade.teams"), {
        icon: "friends",
        attrs: { "data-journey-play": "arcade-teams" },
      }),
      button(t("progress.journey.arcade.bot"), {
        icon: "bot",
        kind: "primary",
        attrs: { "data-journey-play": "arcade-bot" },
      }),
    ),
  );
}

export function journeyMarkup(view: JourneyView, d: JourneyData) {
  const s = seasonState(d.economy?.journey);
  const title = t("progress.journey.title");
  const head = panelHead(
    title,
    t("progress.journey.kicker", { season: s.theme.name }),
    tabs(
      JOURNEY_TABS.map(([id]) => ({
        id,
        label: t(`progress.journey.tab.${id}`),
        selected: view.tab === id,
      })),
      t("progress.journey.sections"),
      "jtab",
    ),
  );
  const body =
    view.tab === "season"
      ? seasonBody(view, d)
      : view.tab === "levels"
        ? levelsBody(view, d)
        : arcadeBody();
  const foot = view.tab === "arcade" ? arcadeFoot() : rewardFoot(view, d);
  return `<section class="ui-panel journey-room" role="dialog" aria-label="${title}" data-journey-tab="${view.tab}" style="--season:${s.theme.color};--season-2:${s.theme.accent}">${head}<div class="ui-panel-body journey-body" data-journey-region="body" data-tab="${view.tab}">${body}</div>${foot}</section>`;
}
