/**
 * What a finished match moved, as numbers and words: XP, your rank, the
 * season, your fighter's mastery, coins. Each is one Progress (view.ts); the
 * screen's rewards row and its Details draw the same ones.
 */
import {
  MAX_PLAYER_LEVEL,
  playerLevel,
  SEASON_THEMES,
  seasonRules,
  seasonTheme,
  type Journey,
} from "../../../../../packages/shared/src/journey";
import {
  MASTERY_REWARDS,
  MASTERY_TIERS,
  masteryTier,
  nextMastery,
  rankAt,
  rankColor,
  RANKS,
  type Rating,
} from "../../../../../packages/shared/src/accounts";
import type { XpAward } from "../../adventure-ui";
import { t, translated } from "../../i18n";
import type { Progress } from "./view";
import { count } from "./words";

export const num = (n: number) => n.toLocaleString("en-US");
/** "+14", "−12" (a true minus). */
export const signed = (n: number) => `${n >= 0 ? "+" : "−"}${num(Math.abs(n))}`;
const share = (n: number) => Math.max(0, Math.min(1, n));

/** A mastery tier's name ("Bronze") in the player's language. */
export const masteryTierName = (name: string) =>
  translated(`results.mastery.tier.${name}`, name);
/** What a mastery tier pays ("100 coins"). */
export const masteryPay = (name: (typeof MASTERY_TIERS)[number]["name"]) =>
  t("results.coins", { n: MASTERY_REWARDS[name].coins });

/**
 * Where the XP came from ("Match 25 · First Win 75 · Spark 100"); nothing
 * when it all came from the match itself.
 */
export function xpSources(a: XpAward) {
  const parts = [
    a.run ? t("results.xp.from.match", { n: num(a.run) }) : "",
    a.firstWin ? t("results.xp.from.firstWin", { n: num(a.firstWin) }) : "",
    a.missions ? t("results.xp.from.missions", { n: num(a.missions) }) : "",
    a.spark ? t("results.xp.from.spark", { n: num(a.spark) }) : "",
  ].filter(Boolean);
  return parts.length > 1 ? parts.join(" · ") : "";
}

/** The level bar, from before the match to after it. */
export function xpProgress(a: XpAward): Progress {
  const before = playerLevel(a.xpBefore),
    after = playerLevel(a.xpAfter);
  return {
    id: "xp",
    label: t("results.xp.label"),
    name: t("results.xp.level", { level: after.level }),
    count: after.needed
      ? t("results.xp.progress", {
          into: num(after.into),
          needed: num(after.needed),
        })
      : after.level === MAX_PLAYER_LEVEL
        ? t("results.xp.max")
        : undefined,
    gain: t("results.xp.gain", { n: num(a.gained) }),
    meter: {
      from: share(before.percent / 100),
      to: share(after.percent / 100),
      wraps: after.level > before.level,
      label: t("results.xp.bar", {
        level: after.level,
        percent: Math.round(after.percent),
      }),
    },
    note: xpSources(a) || undefined,
  };
}

/** How far a rating is into its rank (0 to 1; the top rank is full). */
function rankShare(rating: number) {
  const rank = rankAt(rating),
    ceiling = RANKS[RANKS.indexOf(rank) + 1]?.min;
  return ceiling === undefined
    ? 1
    : share((rating - rank.min) / (ceiling - rank.min));
}
/** What comes next before the first rank. */
export const placementNote = (left: number) =>
  count("results.end.placement", left);
/** Your rank after a rated match; null while it isn't one. */
export function rankProgress(r: Rating): Progress | null {
  if (r.before === undefined) return null;
  const moved =
    RANKS.indexOf(rankAt(r.rating)) - RANKS.indexOf(rankAt(r.before));
  const to = rankShare(r.rating);
  return {
    id: "rank",
    label: t("results.rank.label"),
    // Before the first rank there is none to name.
    name: r.placementLeft ? undefined : r.rank,
    count: num(r.rating),
    gain: signed(r.rating - r.before),
    meter: {
      // A new rank starts its bar again; a lost one shows where you landed.
      from: moved > 0 ? 0 : moved < 0 ? to : rankShare(r.before),
      to,
      label: r.next
        ? t("results.rank.bar", {
            rating: num(r.rating),
            next: r.next.name,
            at: num(r.next.at),
          })
        : t("results.rank.barTop", { rating: num(r.rating) }),
    },
    // The shield that held this loss says so; else what comes next.
    note: r.shielded
      ? t("results.rank.shieldHeld")
      : r.placementLeft
        ? placementNote(r.placementLeft)
        : r.next
          ? t("results.rank.next", { next: r.next.name, at: num(r.next.at) })
          : t("results.rank.top"),
    color: r.placementLeft ? undefined : rankColor(r.rank),
    falls: r.rating < r.before,
  };
}

/** The season's tier an amount of season XP stands on. */
export function seasonTierAt(j: Journey, xp: number) {
  const rules = seasonRules(j.season);
  return Math.min(rules.tiers, Math.floor(Math.max(0, xp) / rules.tierXp));
}
export const seasonColor = (j: Journey) =>
  SEASON_THEMES[seasonTheme(j.season.id)].color;
/** The season's bar, by the same XP. */
export function seasonProgress(j: Journey, a: XpAward): Progress {
  const { tiers, tierXp } = seasonRules(j.season),
    now = j.season.xp,
    was = now - a.gained,
    tier = seasonTierAt(j, now);
  const into = (xp: number) =>
    seasonTierAt(j, xp) >= tiers ? 1 : (Math.max(0, xp) % tierXp) / tierXp;
  return {
    id: "season",
    label: t("results.season.label"),
    name: t("results.season.tierOf", { n: tier, total: tiers }),
    gain: `+${num(a.gained)}`,
    meter: {
      from: into(was),
      to: into(now),
      wraps: tier > seasonTierAt(j, was),
      label: t("results.season.bar", { n: tier, total: tiers }),
    },
    note:
      tier >= tiers
        ? t("results.season.done")
        : t("results.season.toNext", {
            into: num(Math.max(0, now) % tierXp),
            per: num(tierXp),
            next: tier + 1,
          }),
    color: seasonColor(j),
  };
}

/** Your matches with a fighter, this one counted in. */
export interface MasteryFact {
  fighter: string;
  matches: number;
  /** False for a match that doesn't count (an Easy bot: MASTERY_RULE). */
  counted: boolean;
}
/** The tier this very match reached, if it did. */
export function masteryReached({ matches, counted }: MasteryFact) {
  const tier = masteryTier(matches);
  return counted && tier?.matches === matches ? tier : null;
}
/** Matches with this fighter toward its next tier. */
export function masteryProgress(m: MasteryFact): Progress {
  const tier = masteryTier(m.matches),
    next = nextMastery(m.matches),
    reached = masteryReached(m),
    floor = tier?.matches ?? 0;
  const into = (matches: number) =>
    next ? share((matches - floor) / (next.matches - floor)) : 1;
  return {
    id: "mastery",
    label: t("results.mastery.label"),
    name: tier ? masteryTierName(tier.name) : m.fighter,
    count: tier
      ? `${m.fighter} · ${num(m.matches)}`
      : t("results.mastery.progress", {
          n: num(m.matches),
          total: MASTERY_TIERS[0].matches,
        }),
    gain: m.counted ? "+1" : undefined,
    meter: {
      from: reached ? 0 : into(m.counted ? m.matches - 1 : m.matches),
      to: into(m.matches),
      label: next
        ? t("results.mastery.bar", {
            n: num(m.matches),
            next: masteryTierName(next.name),
            at: next.matches,
          })
        : t("results.mastery.barTop", { n: num(m.matches) }),
    },
    // What the next tier pays, and what this one paid (by the database: it
    // is not in the match's own coins).
    note: !m.counted
      ? t("results.mastery.easy", {
          easy: t("hub.ai.easy"),
          normal: t("hub.ai.normal"),
          hard: t("hub.ai.hard"),
        })
      : reached
        ? t("results.mastery.reward", {
            tier: masteryTierName(reached.name),
            reward: masteryPay(reached.name),
          })
        : next
          ? t("results.mastery.next", {
              tier: masteryTierName(next.name),
              at: next.matches,
              reward: masteryPay(next.name),
            })
          : t("results.mastery.top"),
    color: tier?.color,
  };
}

/** Coins this end paid; `label` says for what, when not simply the match. */
export const coinsProgress = (
  coins: number,
  label = t("results.coins.label"),
): Progress => ({ id: "coins", label, gain: `+${num(coins)}` });
