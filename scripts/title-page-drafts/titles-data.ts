import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENT_SECTION_GIFTS,
  ACHIEVEMENTS,
} from "../../packages/shared/src/achievements/catalogue";
import type { AchievementSection } from "../../packages/shared/src/achievements/types";
import { medalsDone } from "../../packages/shared/src/achievements/tally";
import { RANK_TIERS } from "../../packages/shared/src/accounts";
import type { CosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { tierRank } from "../../packages/shared/src/cosmetic-tier";
import { CHARACTERS, FIGHTER_IDS } from "../../packages/shared/src/index";
import { LEVEL_MILESTONES } from "../../packages/shared/src/journey";
import { PLAZA_FISH_TITLES } from "../../packages/shared/src/plaza-fish-titles";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import { SPIRE_REWARDS } from "../../packages/shared/src/spire";
import { KEEPER_TITLES } from "../../packages/shared/src/story/keeper-titles";
import {
  TITLE_TIER_ROWS,
  type TitleTierRow,
} from "../../packages/shared/src/title-tier";
import { bossName, rewardGoal } from "../../apps/client/src/raid-words";
import { t } from "../../apps/client/src/i18n";
import { COUNTS } from "../achievement-drafts/player";
import { cardWords, SECTIONS } from "../achievement-drafts/words";
import {
  ALSO_WON,
  CLEARS,
  FRESH,
  KEEPERS,
  LEVEL,
  MASTERY,
  RATING,
  WORN,
} from "./player";
import { GOALS, RULES, SECRET_HINTS, type DraftLang, type Kind } from "./words";

/** One title as the page shows it: the game's own table, and the player. */
export interface PageTitle {
  name: string;
  tier: CosmeticTier;
  kind: Kind;
  goal: string;
  have: number;
  need: number;
  owned: boolean;
  worn: boolean;
  fresh: boolean;
  /** Can't be won any more. */
  limited: boolean;
  /** Its name isn't told until it is won. */
  secret: boolean;
  /** It has a badge drawn for it alone (Legendary and Mythical); the others
   *  share their tier's. */
  ownBadge: boolean;
  /** Won by a medal of the Achievements tab: the two pages link here. */
  medal: boolean;
}

/** A medal's title stands with the place its medal is from. */
const SECTION_KIND: Record<AchievementSection, Kind> = {
  "first-steps": "arena",
  battle: "arena",
  courts: "arena",
  champions: "champions",
  raids: "raid",
  spire: "spire",
  story: "story",
  plaza: "plaza",
  friends: "friends",
};
const FRIENDS = new Set(["Dynamic Duo", "Good Sport"]);
const ARENA_SETS = new Set(["Twice Mythic"]);
function kindOf(r: TitleTierRow): Kind {
  if (FRIENDS.has(r.name)) return "friends";
  if (r.name === "Weekend Champion") return "events";
  switch (r.source) {
    case "raid":
    case "spire":
    case "plaza":
    case "story":
      return r.source;
    case "rank":
      return "arena";
    case "mastery":
      return "champions";
    case "party":
      return "friends";
    case "journey":
      return "collection";
    case "legacy":
    case "supporter":
      return "events";
    case "achievement":
      return ARENA_SETS.has(r.name) || milestone(r.name)
        ? "collection"
        : SECTION_KIND[
            medalStep.get(r.name)?.card.section ?? sectionOf(r.name) ?? "battle"
          ];
  }
}
const milestone = (name: string) =>
  ACHIEVEMENT_MILESTONES.find((m) => m.title === name);
const sectionOf = (name: string) =>
  ACHIEVEMENT_SECTION_GIFTS.find((g) => g.titles?.includes(name))?.section;
const raid = new Map(RAID_REWARDS.map((r) => [r.name, r]));
const medalStep = new Map(
  ACHIEVEMENTS.flatMap((c) =>
    c.steps.flatMap((s) =>
      [...(s.today?.titles ?? []), ...(s.gift?.titles ?? [])].map(
        (n) => [n, { card: c, at: s.at }] as const,
      ),
    ),
  ),
);

/** What wins it, in the player's language, and how far the player is. */
function deed(r: TitleTierRow, lang: DraftLang): [string, number, number] {
  const rule = (k: keyof typeof RULES, n: number | string = "", who = "") =>
    RULES[k][lang].replace("{n}", String(n)).replace("{who}", who);
  const boss = raid.get(r.name);
  if (boss) {
    const clears = boss.boss ? (CLEARS[boss.boss] ?? 0) : 0;
    const need =
      boss.rule.kind === "clears" || boss.rule.kind === "total-clears"
        ? boss.rule.n
        : 1;
    const have =
      boss.rule.kind === "clears"
        ? clears
        : boss.rule.kind === "total-clears"
          ? 27
          : 0;
    const goal = rewardGoal(boss);
    return [boss.boss ? `${bossName(boss.boss)}: ${goal}` : goal, have, need];
  }
  const floor = SPIRE_REWARDS.find((s) => s.item === r.name);
  if (floor)
    return [rule("spire", floor.floor), COUNTS.spireFloor ?? 0, floor.floor];
  const level = LEVEL_MILESTONES.find((m) => m.title === r.name);
  if (level) return [rule("level", level.level), LEVEL, level.level];
  const rank = RANK_TIERS.find((x) => x.name === r.name);
  if (rank)
    return rank.floors[0]
      ? [rule("rank", rank.floors[0]), RATING, rank.floors[0]]
      : [rule("rankStart"), 1, 1];
  const m = milestone(r.name);
  if (m) return [rule("medals", m.medals), medalsDone(COUNTS), m.medals];
  const fighter = FIGHTER_IDS.find(
    (id) => r.name === `${CHARACTERS[id].name} Master`,
  );
  if (fighter)
    return [
      rule("mastery", "", CHARACTERS[fighter].name),
      MASTERY[fighter] ?? 0,
      60,
    ];
  const fish = PLAZA_FISH_TITLES.find((f) => f.name === r.name);
  if (fish) {
    const g = fish.goal;
    const need =
      g.kind === "all"
        ? g.fish.length
        : g.kind === "one" || g.kind === "perfect"
          ? 1
          : g.n;
    const have =
      g.kind === "catches"
        ? COUNTS.fishCaught
        : g.kind === "kinds" || fish.id === "whole-book"
          ? COUNTS.fishKinds
          : fish.id === "first-pond"
            ? COUNTS.firstPondFish
            : 0;
    return [
      t(`plaza.fish.goal.${fish.id}` as never, { n: need }),
      have ?? 0,
      need,
    ];
  }
  const keeper = Object.values(KEEPER_TITLES).findIndex(
    (k) => k.title === r.name,
  );
  if (keeper >= 0)
    return [
      rule("story", "", bossName(Object.values(KEEPER_TITLES)[keeper].keeper)),
      keeper < KEEPERS ? 1 : 0,
      1,
    ];
  if (r.source === "legacy")
    return [rule(/Farm|crop/.test(r.goal) ? "farm" : "oldRank"), 0, 1];
  const section = sectionOf(r.name);
  if (section) return [rule("section", "", SECTIONS[section][lang]), 0, 1];
  const words = GOALS[r.name];
  const step = medalStep.get(r.name);
  if (step)
    return [
      cardWords(step.card, lang)[1].replace(
        "{n}",
        step.at.toLocaleString("en-US"),
      ),
      COUNTS[step.card.metric] ?? 0,
      step.at,
    ];
  return [
    lang === "en" || !words ? r.goal : words[lang === "vi" ? 0 : 1],
    0,
    1,
  ];
}

export function pageTitles(lang: DraftLang, newcomer = false): PageTitle[] {
  const titles = TITLE_TIER_ROWS.map((r): PageTitle => {
    const [goal, count, need] = deed(r, lang);
    const spoils = r.source === "story";
    const owned = !newcomer && (ALSO_WON.has(r.name) || count >= need);
    const have = newcomer ? 0 : owned ? need : Math.min(count, need);
    return {
      name: r.name,
      tier: r.tier,
      kind: kindOf(r),
      goal: spoils && !owned ? RULES.storyWaits[lang] : goal,
      have,
      need,
      owned,
      worn: owned && r.name === WORN,
      fresh: owned && FRESH.has(r.name),
      limited: r.source === "legacy",
      secret: false,
      ownBadge: r.tier === "legendary" || r.tier === "mythic",
      medal:
        medalStep.has(r.name) || !!milestone(r.name) || !!sectionOf(r.name),
    };
  });
  const secrets = SECRET_HINTS.map((hint, i): PageTitle => ({
    name: `secret-${i}`,
    tier: "rare",
    kind: "secret",
    goal: hint[lang],
    have: 0,
    need: 1,
    owned: false,
    worn: false,
    fresh: false,
    limited: false,
    secret: true,
    ownBadge: false,
    medal: false,
  }));
  return [...titles, ...secrets];
}

/** Owned and total of a kind. A Limited title counts only for who has it, so
 *  a kind can always be finished; secrets never say how many there are. */
export function tally(all: readonly PageTitle[], kind: Kind) {
  const mine = all.filter(
    (x) => !x.secret && (!x.limited || x.owned) && inKind(x, kind),
  );
  return { owned: mine.filter((x) => x.owned).length, total: mine.length };
}
const inKind = (x: PageTitle, kind: Kind) =>
  kind === "all" ||
  (kind === "mine"
    ? x.owned
    : kind === "badges"
      ? x.ownBadge
      : x.kind === kind);

const nearness = (x: PageTitle) => x.have / x.need;
/** Inside a tier: new ones, then yours, then the nearest to being won. */
const byUse = (a: PageTitle, b: PageTitle) =>
  Number(b.fresh) - Number(a.fresh) ||
  Number(b.owned) - Number(a.owned) ||
  nearness(b) - nearness(a);

const FIRST_TITLES = ["First Victory", "First Nibble", "Rising Spark"];
export interface Group {
  /** A tier's heading, the closed ones', or none. */
  head: CosmeticTier | "ended" | null;
  titles: PageTitle[];
}
/** The list of a kind: highest tier first, what can't be won any more last. */
export function groupsOf(all: readonly PageTitle[], kind: Kind): Group[] {
  if (kind === "secret")
    return [{ head: null, titles: all.filter((x) => x.secret) }];
  if (kind === "near")
    return [
      {
        head: null,
        titles: all
          .filter((x) => !x.owned && !x.limited && !x.secret && x.need > 1)
          .sort((a, b) => nearness(b) - nearness(a) || a.need - b.need)
          .slice(0, 12),
      },
    ];
  // Nobody's list is empty: the first titles a new player can win.
  if (kind === "mine" && !all.some((x) => x.owned))
    return [
      {
        head: null,
        titles: FIRST_TITLES.flatMap((name) =>
          all.filter((x) => x.name === name),
        ),
      },
    ];
  const here = all.filter((x) => !x.secret && inKind(x, kind));
  const ended = here.filter((x) => x.limited && !x.owned);
  const open = here.filter((x) => !ended.includes(x));
  const tiers = [...new Set(open.map((x) => x.tier))].sort(
    (a, b) => tierRank(b) - tierRank(a),
  );
  return [
    ...tiers.map((tier) => ({
      head: tier,
      titles: open.filter((x) => x.tier === tier).sort(byUse),
    })),
    ...(ended.length ? [{ head: "ended" as const, titles: ended }] : []),
  ];
}
