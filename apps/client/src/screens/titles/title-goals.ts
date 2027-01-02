import { CHARACTERS, FIGHTER_IDS } from "@arena/shared";
import {
  MASTERY_TIERS,
  RANK_TIERS,
  type Progress,
} from "../../../../../packages/shared/src/accounts";
import type { AchievementState } from "../../../../../packages/shared/src/achievements/api";
import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENT_SECTION_GIFTS,
  ACHIEVEMENTS,
} from "../../../../../packages/shared/src/achievements/catalogue";
import {
  milestoneRef,
  sectionRef,
  stepRef,
} from "../../../../../packages/shared/src/achievements/refs";
import { stepsDone } from "../../../../../packages/shared/src/achievements/tally";
import type {
  AchievementCard,
  AchievementSection,
} from "../../../../../packages/shared/src/achievements/types";
import { LEVEL_MILESTONES } from "../../../../../packages/shared/src/journey";
import { PLAZA_FISH_TITLES } from "../../../../../packages/shared/src/plaza-fish-titles";
import {
  RAID_REWARDS,
  type RaidReward,
} from "../../../../../packages/shared/src/raid";
import { KEEPER_TITLES } from "../../../../../packages/shared/src/story/keeper-titles";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import type { TitleTierRow } from "../../../../../packages/shared/src/title-tier";
import { t, translated } from "../../i18n";
import { bossName, rewardGoal } from "../../raid-words";
import { comboName } from "../../skill-words";
import { masteryEntry } from "../mastery/mastery-model";

/**
 * What wins each title, in the player's language, and how far the player is.
 * Found from the shared data that grants it, never title by title; the words
 * are i18n/areas/titles/ (raids' and the pond's: their own areas).
 */
export interface TitleRecords {
  progress: Progress | null;
  /** The player's level (0 until known). */
  level: number;
  /** What the server counted (GET /api/achievements), once read. */
  achievements?: AchievementState;
}
export interface TitleGoal {
  text: string;
  /** How far of how many; `need` is 1 where there is nothing to count. */
  have: number;
  need: number;
}

interface Medal {
  card: AchievementCard;
  at: number;
  /** What a claim of it is made under, where the title is the step's gift. */
  ref?: string;
}
const MEDALS = new Map<string, Medal>(
  ACHIEVEMENTS.flatMap((card) =>
    card.steps.flatMap((s) => [
      ...(s.today?.titles ?? []).map(
        (name) => [name, { card, at: s.at }] as const,
      ),
      ...(s.gift?.titles ?? []).map(
        (name) => [name, { card, at: s.at, ref: stepRef(card, s) }] as const,
      ),
    ]),
  ),
);
const MILESTONES = new Map(ACHIEVEMENT_MILESTONES.map((m) => [m.title, m]));
const SECTION_OF = new Map(
  ACHIEVEMENT_SECTION_GIFTS.flatMap((g) =>
    (g.titles ?? []).map((name) => [name, g] as const),
  ),
);
const RAIDS = new Map(
  RAID_REWARDS.filter((r) => r.slot === "title").map((r) => [r.name, r]),
);
const LEVELS = new Map<string, number>(
  LEVEL_MILESTONES.flatMap((m) =>
    m.title ? [[m.title, Number(m.level)] as const] : [],
  ),
);
const RANKS = new Map<string, number>(
  RANK_TIERS.map((r) => [r.name, r.floors[0]]),
);
const FISH = new Map(PLAZA_FISH_TITLES.map((f) => [f.name, f]));
const KEEPERS = new Map<string, RaidBossId>(
  Object.values(KEEPER_TITLES).map((k) => [k.title, k.keeper]),
);
const MASTERS = new Map(
  FIGHTER_IDS.map((id) => [`${CHARACTERS[id].name} Master`, id]),
);

/** The boss a raid title is won from (none: across every boss). */
export const titleBoss = (name: string) => RAIDS.get(name)?.boss ?? undefined;
/** The Achievements section a medal's title is from. */
export const titleSection = (name: string): AchievementSection | undefined =>
  MEDALS.get(name)?.card.section ?? SECTION_OF.get(name)?.section;
export const isMilestone = (name: string) => MILESTONES.has(name);
/** What a title the player claims is claimed under (refs.ts); none for one
 *  its deed gives by itself. */
export function claimRef(name: string): string | undefined {
  const milestone = MILESTONES.get(name),
    section = SECTION_OF.get(name);
  return milestone
    ? milestoneRef(milestone)
    : section
      ? sectionRef(section)
      : MEDALS.get(name)?.ref;
}

const num = (n: number) => n.toLocaleString("en-US");
/** A goal with nothing to count. */
const once = (text: string): TitleGoal => ({ text, have: 0, need: 1 });
const counted = (text: string, have: number, need: number): TitleGoal => ({
  text,
  have,
  need,
});
/** One the server counts: with no count from it (an older server, no answer
 *  yet), the words alone, never "0 of 25" for who has done 20. */
const serverCounted = (
  r: TitleRecords,
  text: string,
  have: number,
  need: number,
) => (r.achievements ? counted(text, have, need) : once(text));

const counts = (r: TitleRecords) => r.achievements?.counts ?? {};
/** How far a medal's count is. */
const medalHave = (name: string, r: TitleRecords) => {
  const medal = MEDALS.get(name);
  return medal ? (counts(r)[medal.card.metric] ?? 0) : 0;
};
/** The step a medal's title stands on (1: nothing to count). */
const medalNeed = (name: string) => MEDALS.get(name)?.at ?? 1;

function raidGoal(r: RaidReward, records: TitleRecords) {
  const goal = rewardGoal(r);
  return serverCounted(
    records,
    r.boss ? `${bossName(r.boss)}: ${goal}` : goal,
    medalHave(r.name, records),
    medalNeed(r.name),
  );
}
function fishGoal(name: string, records: TitleRecords) {
  const fish = FISH.get(name)!,
    g = fish.goal,
    n = g.kind === "all" ? g.fish.length : "n" in g ? g.n : 1;
  return serverCounted(
    records,
    translated(`plaza.fish.goal.${fish.id}`, fish.description, { n: num(n) }),
    medalHave(name, records),
    medalNeed(name),
  );
}
function sectionGoal(section: AchievementSection, r: TitleRecords) {
  const cards = ACHIEVEMENTS.filter((c) => c.section === section);
  return serverCounted(
    r,
    t("titles.rule.section", { section: t(`titles.section.${section}`) }),
    cards.reduce((sum, c) => sum + stepsDone(c, counts(r)), 0),
    cards.reduce((sum, c) => sum + c.steps.length, 0),
  );
}
const SIGNATURE = "signature-";
function medalGoal({ card, at }: Medal, name: string, english: string) {
  const n = num(at);
  const who = FIGHTER_IDS.find((id) => card.id === SIGNATURE + id);
  if (who)
    return t("titles.rule.combo", {
      who: CHARACTERS[who].name,
      combo: comboName(who),
      n,
    });
  if (card.id === "spire-climb") return t("titles.rule.spire", { n });
  if (card.id === "party-days" && at === 1) return t("titles.goal.party-first");
  return translated(`titles.goal.${card.id}`, english || name, { n });
}

/** `owned`: a story title won may say who it is from; before, it only waits. */
export function titleGoal(
  row: Pick<TitleTierRow, "name" | "source" | "goal">,
  records: TitleRecords,
  owned: boolean,
): TitleGoal {
  const { name } = row;
  const raid = RAIDS.get(name);
  if (raid) return raidGoal(raid, records);
  if (FISH.has(name)) return fishGoal(name, records);
  const keeper = KEEPERS.get(name);
  if (row.source === "story")
    return once(
      keeper && owned
        ? t("titles.rule.keeper", { who: bossName(keeper) })
        : t("titles.rule.storyWaits"),
    );
  const level = LEVELS.get(name);
  if (level)
    return counted(t("titles.rule.level", { n: level }), records.level, level);
  const rating = RANKS.get(name);
  if (rating !== undefined)
    return rating
      ? counted(
          t("titles.rule.rank", { n: num(rating) }),
          records.progress?.rating?.rating ?? 0,
          rating,
        )
      : once(t("titles.rule.rankStart"));
  const fighter = MASTERS.get(name);
  if (fighter) {
    const need = MASTERY_TIERS.at(-1)!.matches;
    return counted(
      t("titles.rule.mastery", { n: need, who: CHARACTERS[fighter].name }),
      masteryEntry(fighter, records.progress).counted,
      need,
    );
  }
  const milestone = MILESTONES.get(name);
  if (milestone)
    return serverCounted(
      records,
      t(milestone.needs ? "titles.rule.medalsLast" : "titles.rule.medals", {
        n: milestone.medals,
      }),
      records.achievements?.medals ?? 0,
      milestone.medals,
    );
  const section = SECTION_OF.get(name);
  if (section) return sectionGoal(section.section, records);
  const medal = MEDALS.get(name);
  if (medal)
    return serverCounted(
      records,
      medalGoal(medal, name, row.goal),
      medalHave(name, records),
      medal.at,
    );
  if (row.source === "supporter") return once(t("titles.rule.founder"));
  if (row.source === "legacy")
    return once(
      t(
        /Farm|crop/.test(row.goal) ? "titles.rule.farm" : "titles.rule.oldRank",
      ),
    );
  return once(row.goal);
}
