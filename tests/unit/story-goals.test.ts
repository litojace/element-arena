import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  freshFightFacts,
  goalMet,
  judgeStars,
  type StoryFightFacts,
  type StoryRoundFacts,
} from "../../packages/shared/src/story/fight-facts";
import type { StarGoal } from "../../packages/shared/src/story/star-goals";

const round = (over: Partial<StoryRoundFacts> = {}): StoryRoundFacts => ({
  won: true,
  healthLeft: 0.4,
  lowest: 0.4,
  kosByPlayer: 1,
  foes: 1,
  onCircle: false,
  playerUltimates: 0,
  allyUltimates: [],
  ...over,
});
const won = (over: Partial<StoryFightFacts> = {}): StoryFightFacts => ({
  ...freshFightFacts("terradon"),
  won: true,
  seconds: 90,
  ...over,
});

/** Each goal: facts that meet it, and facts that just miss it. */
const CASES: [StarGoal, Partial<StoryFightFacts>, Partial<StoryFightFacts>][] =
  [
    [{ kind: "clear" }, {}, { won: false }],
    [{ kind: "under", seconds: 80 }, { seconds: 80 }, { seconds: 80.5 }],
    [
      { kind: "last-wave-under", seconds: 25 },
      { waves: [40, 25] },
      { waves: [10, 26] },
    ],
    [
      { kind: "each-wave-under", seconds: 30 },
      { waves: [30, 12] },
      { waves: [31, 12] },
    ],
    [{ kind: "no-down" }, { downs: 0 }, { downs: 1 }],
    [
      { kind: "team-no-down" },
      { allyDowns: { wombolder: 0 } },
      { allyDowns: { wombolder: 1 } },
    ],
    [
      { kind: "ally-no-down", allies: ["terradon"] },
      { allyDowns: { pangrove: 2 } },
      { allyDowns: { terradon: 1 } },
    ],
    [
      { kind: "every-round" },
      { rounds: [round(), round()] },
      { rounds: [round(), round({ won: false }), round()] },
    ],
    [
      { kind: "round-above", health: 0.5 },
      { rounds: [round({ won: false }), round({ healthLeft: 0.51 })] },
      {
        rounds: [
          round({ healthLeft: 0.5 }),
          round({ won: false, healthLeft: 0.9 }),
        ],
      },
    ],
    [
      { kind: "round-from-below", health: 0.7 },
      { rounds: [round({ lowest: 0.29 })] },
      { rounds: [round({ lowest: 0.3 }), round({ won: false, lowest: 0.1 })] },
    ],
    [
      { kind: "all-kos-in-round" },
      { rounds: [round({ foes: 3, kosByPlayer: 3 })] },
      { rounds: [round({ foes: 3, kosByPlayer: 2 })] },
    ],
    [
      { kind: "rounds-on-circle" },
      { rounds: [round({ onCircle: true }), round({ onCircle: true })] },
      { rounds: [round({ onCircle: true }), round()] },
    ],
    [
      { kind: "ultimate", times: 1 },
      { ultimatesLanded: 1 },
      { ultimatesCast: 3 },
    ],
    [
      { kind: "team-ultimates-in-round" },
      { rounds: [round({ playerUltimates: 1, allyUltimates: [2] })] },
      { rounds: [round({ playerUltimates: 1, allyUltimates: [0] })] },
    ],
    [{ kind: "no-ultimate" }, { ultimatesCast: 0 }, { ultimatesCast: 1 }],
    [{ kind: "hazard-hits", most: 1 }, { hazardHits: 1 }, { hazardHits: 2 }],
    [
      { kind: "hazard-on-enemy", times: 3 },
      { hazardOnFoes: 3 },
      { hazardOnFoes: 2 },
    ],
    [{ kind: "pillars", times: 3 }, { pillars: 3 }, { pillars: 2 }],
    [{ kind: "dodge-borrowed" }, { borrowedHits: 0 }, { borrowedHits: 1 }],
    [
      { kind: "champion-of", ids: ["terradon", "wombolder"] },
      { champion: "wombolder" },
      { champion: "voltkit" },
    ],
  ];

describe("story star goals", () => {
  it.each(CASES)("%j is met and missed by the facts", (goal, meets, misses) => {
    expect(goalMet(goal, won(meets))).toBe(true);
    expect(goalMet(goal, won(misses))).toBe(false);
  });

  it("covers every goal kind chapter 1 uses", () => {
    const tested = new Set(CASES.map(([g]) => g.kind));
    for (const stage of STORY_CHAPTERS.flatMap((c) => c.stages))
      for (const goal of stage.goals) expect(tested).toContain(goal.kind);
  });

  it("meets no goal in a loss, so a loss earns no star", () => {
    const lost = won({ won: false, downs: 0, ultimatesCast: 0 });
    for (const [goal] of CASES) expect(goalMet(goal, lost)).toBe(false);
    expect(
      judgeStars(
        [{ kind: "clear" }, { kind: "no-down" }, { kind: "no-ultimate" }],
        lost,
      ),
    ).toBe(0);
  });

  it("gives the first star for a win and one bit for each further goal", () => {
    const goals: [StarGoal, StarGoal, StarGoal] = [
      { kind: "clear" },
      { kind: "no-down" },
      { kind: "under", seconds: 60 },
    ];
    expect(judgeStars(goals, won({ downs: 1, seconds: 90 }))).toBe(0b001);
    expect(judgeStars(goals, won({ downs: 0, seconds: 90 }))).toBe(0b011);
    expect(judgeStars(goals, won({ downs: 1, seconds: 50 }))).toBe(0b101);
    expect(judgeStars(goals, won({ downs: 0, seconds: 50 }))).toBe(0b111);
  });

  it("rounds-on-circle and every-round need rounds: a room without them never meets them", () => {
    expect(goalMet({ kind: "rounds-on-circle" }, won())).toBe(false);
    expect(goalMet({ kind: "every-round" }, won())).toBe(false);
    expect(goalMet({ kind: "last-wave-under", seconds: 99 }, won())).toBe(
      false,
    );
  });
});
