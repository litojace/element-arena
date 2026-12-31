/**
 * A story stage's star goals in the player's language (packages/shared/
 * src/story/star-goals.ts, StarGoal): one line each, for the stage's
 * results (results/end/story-end.ts) and, later, its card. Every kind has its
 * line: the switch is exhaustive, so a new kind fails to compile here. A
 * goal about the stage's Keeper or its captain's borrowed move reads which
 * one it is from the stage.
 */
import { CHARACTERS } from "../../../../packages/shared/src/index";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import { ANSWERED_MECHANICS } from "../../../../packages/shared/src/story/goal-fit";
import type { StarGoal } from "../../../../packages/shared/src/story/star-goals";
import type { StoryStage } from "../../../../packages/shared/src/story/types";
import { locale, t, type MessageKey } from "../i18n";
import { skillName } from "../skill-words";

/** What a goal's words read of its stage. */
type GoalStage = Pick<StoryStage, "id" | "place" | "foes" | "rules">;

/** The stage's Keeper: a goal about it is only on a Keeper stage (goal-fit.ts). */
function keeperOf({ id, place }: GoalStage): RaidBossId {
  if ("raid" in place) return place.raid;
  throw new Error(`Story stage ${id}: a goal about a Keeper, and it has none`);
}

/** The captain's borrowed move, one with an answer of its own (goal-fit.ts). */
function borrowedBy({ id, foes }: GoalStage) {
  const move = foes.find((f) => f.borrows)?.borrows;
  const answered = ANSWERED_MECHANICS.find((m) => m === move);
  if (answered) return answered;
  throw new Error(`Story stage ${id}: no answer to its borrowed move`);
}

/** A skill's shown name, from its id. */
function skillById(id: string) {
  const all = Object.values(CHARACTERS).flatMap((c) => [c.basic, ...c.skills]);
  return skillName(all.find((a) => a.id === id) ?? { id, name: id });
}

/** "Never", "once at most", "{n} times at most": the line for a most of `n`. */
const atMost = (
  base: "story.goal.skillHits" | "story.goal.skillHitsRound",
  n: number,
): MessageKey => `${base}.${n === 0 ? "none" : n === 1 ? "one" : "other"}`;

/** Who the stage asks the player to keep alive (goal-fit.ts). */
function escortOf({ id, rules }: GoalStage) {
  const escort = rules?.find((r) => r.kind === "escort");
  if (escort) return escort.body;
  throw new Error(`Story stage ${id}: a goal about an escort, and it has none`);
}

/** Champions' names as one phrase ("Terradon and Pangrove", "A or B"). */
function names(
  ids: readonly (keyof typeof CHARACTERS)[],
  type: "conjunction" | "disjunction",
) {
  const list = ids.map((id) => CHARACTERS[id]?.name ?? id);
  try {
    return new Intl.ListFormat(locale(), { type }).format(list);
  } catch {
    return list.join(" / ");
  }
}

/**
 * A number and the word after it stay on one line ("40 s", "2 veces"): a
 * narrow card once left a lone "s" on a row of its own.
 */
const holdNumbers = (line: string) => line.replace(/(\d) (?=\S)/g, "$1\u00a0");

export const goalText = (goal: StarGoal, stage: GoalStage): string =>
  holdNumbers(goalLine(goal, stage));

function goalLine(goal: StarGoal, stage: GoalStage): string {
  switch (goal.kind) {
    case "clear":
      return t("story.goal.clear");
    case "under":
      return t("story.goal.under", { s: goal.seconds });
    case "last-wave-under":
      return t("story.goal.lastWaveUnder", { s: goal.seconds });
    case "each-wave-under":
      return t("story.goal.eachWaveUnder", { s: goal.seconds });
    case "no-down":
      return t("story.goal.noDown");
    case "team-no-down":
      return t("story.goal.teamNoDown");
    case "ally-no-down":
      return t("story.goal.allyNoDown", {
        names: names(goal.allies, "conjunction"),
      });
    case "every-round":
      return t("story.goal.everyRound");
    case "round-above":
      return t("story.goal.roundAbove", {
        pct: Math.round(goal.health * 100),
      });
    case "round-from-below":
      // The share lost: 0.7 lost is under 30% left.
      return t("story.goal.roundFromBelow", {
        pct: Math.round((1 - goal.health) * 100),
      });
    case "all-kos-in-round":
      return t("story.goal.allKos");
    case "rounds-on-circle":
      return t("story.goal.roundsOnCircle");
    case "ultimate":
      return t("story.goal.ultimate", { n: goal.times });
    case "team-ultimates-in-round":
      return t("story.goal.teamUltimates");
    case "no-ultimate":
      return t("story.goal.noUltimate");
    case "hazard-hits":
      return goal.most === 0
        ? t("story.goal.hazardNone")
        : t(
            goal.most === 1
              ? "story.goal.hazardHits.one"
              : "story.goal.hazardHits.other",
            { n: goal.most },
          );
    case "hazard-on-enemy":
      return t("story.goal.hazardOnEnemy", { n: goal.times });
    case "pillars":
      return t(`story.goal.pillars.${keeperOf(stage)}`, { n: goal.times });
    case "keeper-feat":
      return t(`story.goal.feat.${keeperOf(stage)}`);
    case "first-try":
      return t("story.goal.firstTry");
    case "answer-borrowed":
      return t(`story.goal.answer.${borrowedBy(stage)}`, { n: goal.times });
    case "skill-hits":
      return t(
        atMost(
          goal.inRound ? "story.goal.skillHitsRound" : "story.goal.skillHits",
          goal.most,
        ),
        { skill: skillById(goal.skill), n: goal.most },
      );
    case "bank-gems":
      return t(goal.kept ? "story.goal.bankGemsKept" : "story.goal.bankGems", {
        n: goal.times,
      });
    case "orbs-taken":
      return t(goal.inRound ? "story.goal.orbsRound" : "story.goal.orbs", {
        n: goal.times,
      });
    case "no-dash":
      return t(goal.inRound ? "story.goal.noDashRound" : "story.goal.noDash");
    case "kos-within":
      return t("story.goal.kosWithin", { n: goal.kos, s: goal.seconds });
    case "round-elements":
      return t("story.goal.roundElements", { n: goal.times });
    case "escort-above":
      return t(`story.goal.escortAbove.${escortOf(stage)}`, {
        pct: Math.round(goal.health * 100),
      });
    case "dodge-borrowed":
      return t("story.goal.dodgeBorrowed");
    case "lands-under":
      return t("story.goal.landsUnder", { s: goal.seconds });
    case "no-note-missed":
      return t("story.goal.noNoteMissed");
    case "bump-back":
      return t("story.goal.bumpBack");
    case "champion-of":
      return t("story.goal.championOf", {
        names: names(goal.ids, "disjunction"),
      });
  }
}
