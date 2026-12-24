import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  freshDeeds,
  freshFightFacts,
  goalMet,
  judgeStars,
  type StoryDeeds,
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
  champion: "terradon",
  deeds: freshDeeds(),
  ...over,
});
const deeds = (over: Partial<StoryDeeds>): StoryDeeds => ({
  ...freshDeeds(),
  ...over,
});
/** A round with these deeds. */
const did = (over: Partial<StoryDeeds>, won = true) =>
  round({ won, deeds: deeds(over) });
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
    [
      { kind: "skill-hits", skill: "ghostfire", most: 1 },
      { deeds: deeds({ skillHits: { ghostfire: 1, "full-moon": 9 } }) },
      { deeds: deeds({ skillHits: { ghostfire: 2 } }) },
    ],
    // In a round you win: a clean round you lose is no star.
    [
      { kind: "skill-hits", skill: "ghostfire", most: 0, inRound: true },
      { rounds: [did({ skillHits: { ghostfire: 3 } }), did({})] },
      { rounds: [did({ skillHits: { ghostfire: 1 } }), did({}, false)] },
    ],
    // Three in one round, not two and one.
    [
      { kind: "bank-gems", times: 3 },
      { rounds: [did({ gemsBanked: 3, gemsLost: 2 }, false)] },
      { rounds: [did({ gemsBanked: 2 }), did({ gemsBanked: 1 })] },
    ],
    [
      { kind: "bank-gems", times: 3, kept: true },
      { rounds: [did({ gemsLost: 1 }), did({ gemsBanked: 3 })] },
      { rounds: [did({ gemsBanked: 4, gemsLost: 1 })] },
    ],
    [
      { kind: "orbs-taken", times: 10 },
      { deeds: deeds({ orbs: 10 }) },
      { deeds: deeds({ orbs: 9 }) },
    ],
    [
      { kind: "orbs-taken", times: 3, inRound: true },
      { rounds: [did({ orbs: 3 })] },
      { rounds: [did({ orbs: 2 }), did({ orbs: 1 })] },
    ],
    [
      { kind: "no-dash" },
      { deeds: deeds({ dashes: 0 }) },
      { deeds: deeds({ dashes: 1 }) },
    ],
    [
      { kind: "no-dash", inRound: true },
      { rounds: [did({ dashes: 4 }), did({})] },
      { rounds: [did({ dashes: 1 }), did({}, false)] },
    ],
    // Any two next to each other, not only the first.
    [
      { kind: "kos-within", kos: 2, seconds: 5 },
      { foeDowns: [10, 40, 45] },
      { foeDowns: [10, 15.1, 40] },
    ],
    [
      { kind: "kos-within", kos: 3, seconds: 2 },
      { foeDowns: [1, 10, 11, 12] },
      { foeDowns: [10, 11, 12.5] },
    ],
    // Won rounds only, and two champions of one element are one.
    [
      { kind: "round-elements", times: 2 },
      { rounds: [round(), round({ champion: "voltkit" })] },
      {
        rounds: [
          round(),
          round({ champion: "wombolder" }),
          round({ champion: "voltkit", won: false }),
        ],
      },
    ],
    [
      { kind: "answer-borrowed", times: 3 },
      { borrowedAnswers: 3 },
      { borrowedAnswers: 2 },
    ],
    [{ kind: "keeper-feat" }, { keeperFeat: true }, { keeperFeat: false }],
    [{ kind: "first-try" }, { phaseMisses: 0 }, { phaseMisses: 1 }],
    [
      { kind: "escort-above", health: 0.5 },
      { escortLowest: 0.51 },
      { escortLowest: 0.5 },
    ],
    [{ kind: "no-note-missed" }, { notesMissed: 0 }, { notesMissed: 1 }],
    [{ kind: "bump-back", seconds: 0.5 }, { bumpBack: 0.5 }, { bumpBack: 0.6 }],
    [{ kind: "bump-back", seconds: 0.5 }, { bumpBack: 0 }, { bumpBack: null }],
    [{ kind: "lands-under", seconds: 45 }, { seconds: 45 }, { seconds: 46 }],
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
