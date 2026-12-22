/**
 * Whether a stage's star goals can be met in the room the stage is played
 * in: a goal the room never counts would be a star nobody can win. The
 * catalog's check asks it of every stage (catalog.ts, storyCatalogProblems).
 */
import { ARENAS, CHARACTERS } from "../index.js";
import type { SpireEliteMechanic } from "../spire.js";
import type { StarGoal } from "./star-goals.js";
import type { StoryStage } from "./types.js";

/** The borrowed moves with an answer of their own the server counts. */
export const ANSWERED_MECHANICS = [
  "bubbles",
  "polarity",
  "dive",
] as const satisfies readonly SpireEliteMechanic[];

const SKILLS = new Set(
  Object.values(CHARACTERS).flatMap((c) =>
    [c.basic, ...c.skills].map((a) => a.id),
  ),
);

const hasRule = (stage: StoryStage, id: string) =>
  (stage.rules ?? []).some(
    (r) =>
      (r.kind === "mutator" && r.id === id) ||
      (r.kind === "arcade" && r.event === id),
  );

/** Why a goal can never be met on this stage, or undefined when it can. */
function misfit(goal: StarGoal, stage: StoryStage): string | undefined {
  const rounds =
    stage.kind === "duel" || stage.kind === "teams" || stage.kind === "ffa";
  if ("inRound" in goal && goal.inRound && !rounds)
    return "is about a round, and the stage has none";
  switch (goal.kind) {
    case "every-round":
    case "round-above":
    case "round-from-below":
    case "all-kos-in-round":
    case "team-ultimates-in-round":
      return rounds ? undefined : "is about rounds, and the stage has none";
    case "last-wave-under":
    case "each-wave-under":
      return stage.kind === "waves" ? undefined : "needs a wave stage";
    case "rounds-on-circle":
      return hasRule(stage, "crown") || hasRule(stage, "crown-chase")
        ? undefined
        : "needs Crown Hill or Crown Chase";
    case "bank-gems":
      return hasRule(stage, "rush") ? undefined : "needs Orb Rush";
    case "round-elements":
      return hasRule(stage, "random") ? undefined : "needs Fighter roulette";
    case "hazard-hits":
    case "hazard-on-enemy": {
      const court = "court" in stage.place ? ARENAS[stage.place.court] : null;
      return hasRule(stage, "meteor-mayhem") ||
        court?.hazards.some((h) => h.damage > 0)
        ? undefined
        : "needs a court or a rule that hurts";
    }
    case "skill-hits":
      return SKILLS.has(goal.skill)
        ? undefined
        : `names no skill: ${goal.skill}`;
    case "kos-within":
      return stage.foes.length >= goal.kos
        ? undefined
        : `needs ${goal.kos} foes`;
    case "ally-no-down":
      return goal.allies.every((a) => stage.allies?.includes(a))
        ? undefined
        : "names someone who isn't beside the player";
    case "dodge-borrowed":
      return stage.kind === "elite" ? undefined : "needs an elite stage";
    case "answer-borrowed":
      return stage.foes.some((f) =>
        ANSWERED_MECHANICS.some((m) => m === f.borrows),
      )
        ? undefined
        : `needs a captain who borrows ${ANSWERED_MECHANICS.join(", ")}`;
    case "escort-above":
      return stage.rules?.some((r) => r.kind === "escort")
        ? undefined
        : "needs the escort rule";
    case "no-note-missed":
      return stage.kind === "medley" ? undefined : "needs the Octave";
    case "lands-under":
    case "bump-back":
      return stage.kind === "first-tussle" ? undefined : "needs First Tussle";
    case "pillars":
    case "keeper-feat":
    case "first-try":
      return stage.kind === "keeper" ? undefined : "needs a Keeper stage";
    default:
      return undefined;
  }
}

/** The stage's goals that can never be met there, one line each. */
export const goalProblems = (stage: StoryStage): string[] =>
  stage.goals.flatMap((goal) => {
    const why = misfit(goal, stage);
    return why ? [`stage ${stage.id}'s goal ${goal.kind} ${why}`] : [];
  });
