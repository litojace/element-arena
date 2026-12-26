// A star nobody can win is a broken stage: the catalog refuses a goal its
// stage's room never counts (packages/shared/src/story/goal-fit.ts).
import { describe, expect, it } from "vitest";
import { goalProblems } from "../../packages/shared/src/story/goal-fit";
import type { StarGoal } from "../../packages/shared/src/story/star-goals";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { testStage } from "../helpers/story-room";

const foe = { champion: "wombolder", level: "normal" } as const;
const KEEPER = {
  kind: "keeper",
  place: { raid: "tidewyrm" },
  foes: [],
} as const;
const captain = (borrows: "bubbles" | "hands"): Partial<StoryStage> => ({
  kind: "elite",
  place: { spireZone: 2 },
  foes: [{ ...foe, borrows }],
});
const rule = (id: "rush" | "random" | "crown"): Partial<StoryStage> => ({
  rules: [{ kind: "mutator", id }],
});

/** Each goal: a stage it fits, and one where it could never be met. */
const CASES: [StarGoal, Partial<StoryStage>, Partial<StoryStage>][] = [
  [{ kind: "every-round" }, {}, captain("bubbles")],
  [{ kind: "no-dash", inRound: true }, {}, KEEPER],
  [
    { kind: "each-wave-under", seconds: 9 },
    { kind: "waves", place: { spireZone: 1 } },
    {},
  ],
  [{ kind: "rounds-on-circle" }, rule("crown"), {}],
  [{ kind: "bank-gems", times: 3 }, rule("rush"), {}],
  [{ kind: "round-elements", times: 2 }, rule("random"), {}],
  // Lily Marsh's ponds surge; the Bamboo Dojo has nothing that hurts.
  [
    { kind: "hazard-on-enemy", times: 2 },
    { place: { court: "tide-pools" } },
    {},
  ],
  [{ kind: "skill-hits", skill: "ghostfire", most: 1 }, {}, captain("bubbles")],
  [{ kind: "kos-within", kos: 2, seconds: 5 }, { foes: [foe, foe] }, {}],
  [
    { kind: "ally-no-down", allies: ["tidefin"] },
    { allies: ["tidefin"] },
    { allies: ["glacelle"] },
  ],
  [{ kind: "dodge-borrowed" }, captain("hands"), {}],
  // Grasping hands are stepped out of: no answer of their own to count.
  [{ kind: "answer-borrowed", times: 3 }, captain("bubbles"), captain("hands")],
  [{ kind: "pillars", times: 3 }, KEEPER, {}],
  [{ kind: "keeper-feat" }, KEEPER, {}],
  [{ kind: "first-try" }, KEEPER, {}],
  [
    { kind: "escort-above", health: 0.5 },
    { rules: [{ kind: "escort", body: "mortar" }] },
    {},
  ],
];

const withGoal = (over: Partial<StoryStage>, goal: StarGoal) =>
  testStage({ ...over, goals: [{ kind: "clear" }, { kind: "no-down" }, goal] });

describe("a goal fits its stage", () => {
  it.each(CASES)("%j", (goal, fits, misfits) => {
    expect(goalProblems(withGoal(fits, goal))).toEqual([]);
    const spoiled =
      goal.kind === "skill-hits" ? { ...goal, skill: "gostfire" } : goal;
    expect(goalProblems(withGoal(misfits, spoiled))).toHaveLength(1);
  });
});
