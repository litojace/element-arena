/**
 * The few big things a match can bring, each with its medal: a level, a
 * rank, a tier. The biggest comes first (WEIGHT), whatever the mode.
 */
import {
  LEVEL_MILESTONES,
  levelUpCoins,
  type Journey,
} from "../../../../../packages/shared/src/journey";
import {
  MASTERY_REWARDS,
  RANK_TIERS,
  rankNamed,
  type Rating,
} from "../../../../../packages/shared/src/accounts";
import type { XpAward } from "./xp-award";
import { milestoneWords, titleName } from "../../cosmetic-names";
import { unlockName, unlocksBetween } from "../../feature-unlocks";
import { t } from "../../i18n";
import {
  masteryReached,
  masteryTierName,
  seasonColor,
  seasonTierAt,
  type MasteryFact,
} from "./progress";
import type { Moment } from "./view";

/** Which medal stands first when a match brings several. */
const WEIGHT = [
  "tier",
  "item",
  "title",
  "level",
  "rank",
  "mastery",
  "season",
  "shield",
  "achievement",
] as const;
type Kind = (typeof WEIGHT)[number];
type Weighed = Moment & { kind: Kind };
const biggestFirst = (all: Weighed[]): Moment[] =>
  [...all]
    .sort((a, b) => WEIGHT.indexOf(a.kind) - WEIGHT.indexOf(b.kind))
    .map(({ kind: _, ...moment }) => moment);

/** All a level-up brought: its coins, a milestone's prize, what it opened. */
export function levelUpGains(a: XpAward) {
  const prizes = LEVEL_MILESTONES.filter(
      (m) => m.level > a.before && m.level <= a.after,
    ).flatMap((m) => milestoneWords(m, false)),
    opened = unlocksBetween(a.before, a.after).map(unlockName);
  return [
    t("results.coins.gain", { n: levelUpCoins(a.before, a.after) }),
    ...prizes,
    ...(opened.length
      ? [
          t("results.levelup.unlocked", {
            list: opened.join(t("results.list.separator")),
          }),
        ]
      : []),
  ];
}
/** A level-up in one line, for Details; none without one. */
export const levelUpLines = (a: XpAward | null) =>
  a && a.after > a.before
    ? [
        [
          t("results.levelup.title", { level: a.after }),
          ...levelUpGains(a),
        ].join(" · "),
      ]
    : [];
function levelMoment(a: XpAward): Weighed[] {
  if (a.after <= a.before) return [];
  const gains = levelUpGains(a);
  return [
    {
      kind: "level",
      id: "level",
      color: "var(--tx-time)",
      mark: { text: String(a.after) },
      title: t("results.levelup.title", { level: a.after }),
      // The coins, unless the level brought something rarer.
      note: gains[1] ?? gains[0],
      inCoins: gains.length === 1,
    },
  ];
}

/** A new rank, a new tier, the first rank, or the shield that held a loss. */
function rankMoment(r: Rating): Weighed[] {
  const now = rankNamed(r.rank);
  if (!now || r.before === undefined || r.placementLeft) return [];
  const tier = RANK_TIERS[now.tier],
    medal = { id: "rank", color: now.color, title: `${r.rank}!` };
  if (r.shielded)
    return [
      {
        ...medal,
        kind: "shield",
        mark: { icon: "shield" },
        title: t("results.rank.shieldHeld"),
        note: r.rank,
      },
    ];
  const mark = { text: r.rank.split(" ").at(-1) ?? "" };
  if (r.previousRank === "Unranked")
    return [
      { ...medal, kind: "tier", mark, note: t("results.rank.burst.ranked") },
    ];
  const was = r.previousRank ? rankNamed(r.previousRank) : undefined;
  if (!was) return [];
  if (now.tier > was.tier)
    return [
      {
        ...medal,
        kind: "tier",
        mark,
        note: tier.coins
          ? t("results.coins.gain", { n: tier.coins })
          : t("results.rank.burst.newTier"),
        inCoins: !!tier.coins,
      },
    ];
  return now.tier === was.tier && now.step > was.step
    ? [{ ...medal, kind: "rank", mark, note: t("results.rank.burst.up") }]
    : [];
}

function seasonMoment(j: Journey, a: XpAward): Weighed[] {
  const tier = seasonTierAt(j, j.season.xp);
  return tier > seasonTierAt(j, j.season.xp - a.gained)
    ? [
        {
          kind: "season",
          id: "season",
          color: seasonColor(j),
          mark: { text: String(tier) },
          title: t("results.season.tier", { n: tier }),
          note: t("results.season.label"),
        },
      ]
    : [];
}
function masteryMoment(m: MasteryFact): Weighed[] {
  const tier = masteryReached(m);
  return tier
    ? [
        {
          kind: "mastery",
          id: "mastery",
          color: tier.color,
          mark: { icon: "user" },
          title: `${m.fighter}: ${masteryTierName(tier.name)}`,
          note: t("results.coins.gain", {
            n: MASTERY_REWARDS[tier.name].coins,
          }),
          inCoins: true,
        },
      ]
    : [];
}

export interface MomentFacts {
  journey?: Journey;
  award?: XpAward | null;
  rating?: Rating;
  mastery?: MasteryFact;
  /** Names of the achievements this match finished. */
  achievements?: readonly string[];
  /** Titles it gave, by the server's names, and what for. */
  titles?: readonly { name: string; note: string }[];
  /** Cosmetics it gave, in the player's language, each with what it is. */
  items?: readonly { id: string; name: string; note: string; color: string }[];
}
export function momentsOf(f: MomentFacts): Moment[] {
  const { award, journey } = f;
  return biggestFirst([
    ...(award ? levelMoment(award) : []),
    ...(f.rating ? rankMoment(f.rating) : []),
    ...(award && journey ? seasonMoment(journey, award) : []),
    ...(f.mastery ? masteryMoment(f.mastery) : []),
    ...(f.items ?? []).map(({ id, name, note, color }): Weighed => ({
      kind: "item",
      id: `item:${id}`,
      color,
      mark: { icon: "wardrobe" },
      title: name,
      note,
    })),
    ...(f.titles ?? []).map(({ name, note }): Weighed => ({
      kind: "title",
      id: `title:${name}`,
      color: "var(--tx-coin)",
      mark: { icon: "leaderboard" },
      title: titleName(name),
      note,
    })),
    ...(f.achievements ?? []).map((name): Weighed => ({
      kind: "achievement",
      id: `achievement:${name}`,
      color: "var(--tx-ok)",
      mark: { icon: "star" },
      title: name,
      note: t("results.end.achievement"),
    })),
  ]);
}
