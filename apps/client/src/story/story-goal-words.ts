/**
 * A story stage's star goals in the player's language (packages/shared/
 * src/story/star-goals.ts, StarGoal): one line each, for the stage's
 * results (story-results.ts) and, later, its card. Every kind has its
 * line: the switch is exhaustive, so a new kind fails to compile here.
 */
import { CHARACTERS } from "../../../../packages/shared/src/index";
import type { StarGoal } from "../../../../packages/shared/src/story/star-goals";
import { locale, t } from "../i18n";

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

export function goalText(goal: StarGoal): string {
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
      return t("story.goal.pillars", { n: goal.times });
    case "dodge-borrowed":
      return t("story.goal.dodgeBorrowed");
    case "lands-under":
      return t("story.goal.landsUnder", { s: goal.seconds });
    case "bump-back":
      return t("story.goal.bumpBack");
    case "champion-of":
      return t("story.goal.championOf", {
        names: names(goal.ids, "disjunction"),
      });
  }
}
