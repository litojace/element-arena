/**
 * What a story stage's room counted in the fight, and the stars that
 * earns (docs/story/04-systems.md, section 3, `story-goals.ts`). The room
 * fills these from its own simulation, never from anything a client
 * sends; `judgeStars` turns them into star bits by the stage's three goals
 * (star-goals.ts). Pure, so every goal is tested by itself
 * (tests/unit/story-goals.test.ts).
 */
import { CHARACTERS, type CharacterId } from "../index.js";
import { starsOf, type StarGoal } from "./star-goals.js";

/** One round of a match room, from the player's side. */
export interface StoryRoundFacts {
  /** The player's side won the round. */
  won: boolean;
  /** The player's share of health at the round's end (0 when down). */
  healthLeft: number;
  /** The player's lowest share of health during the round. */
  lowest: number;
  /** Opponents the player knocked out in the round. */
  kosByPlayer: number;
  /** Opponents in the round. */
  foes: number;
  /** The round was won on the circle (Crown Hill's hold), not by knockouts. */
  onCircle: boolean;
  /** Ultimates the player landed in the round. */
  playerUltimates: number;
  /** Ultimates each ally landed in the round, in the plan's ally order. */
  allyUltimates: number[];
  /** The champion the player fought the round as (a roulette deals a new one). */
  champion: CharacterId;
  /** What the player did in the round. */
  deeds: StoryDeeds;
}

/** What a room counts of the player's own play, in a round and in the whole stage. */
export interface StoryDeeds {
  /** Hits taken from each foe's skill, by ability id. */
  skillHits: Partial<Record<string, number>>;
  dashes: number;
  /** Orbs picked up (healing and energy). */
  orbs: number;
  /** Orb Rush: gems banked, and gems a hit knocked loose. */
  gemsBanked: number;
  gemsLost: number;
}

export const freshDeeds = (): StoryDeeds => ({
  skillHits: {},
  dashes: 0,
  orbs: 0,
  gemsBanked: 0,
  gemsLost: 0,
});

export interface StoryFightFacts {
  /** The player won the stage. */
  won: boolean;
  /** Seconds of fight, from the first countdown's end to the win. */
  seconds: number;
  /** The champion the player fought as. */
  champion: CharacterId;
  /** Times the player went down. */
  downs: number;
  /** Times each ally went down (a dizzy spell), by champion. */
  allyDowns: Partial<Record<CharacterId, number>>;
  /** A match room's rounds, in order (empty in a Spire or raid room). */
  rounds: StoryRoundFacts[];
  /** A Spire room's waves: seconds from each wave's start to its clear. */
  waves: number[];
  /** Ultimates the player landed (hit someone with). */
  ultimatesLanded: number;
  /** Ultimates the player cast. */
  ultimatesCast: number;
  /** Times the stage's hazard (rockfall, …) hit the player. */
  hazardHits: number;
  /** Times the stage's hazard hit the player's opponents. */
  hazardOnFoes: number;
  /** Pillars the player baited the Keeper's charge into. */
  pillars: number;
  /** Times the elite's borrowed move hit the player. */
  borrowedHits: number;
  /**
   * First Tussle: seconds between Fawnfare's headbutt landing and the
   * player's nearest swing that reached it, before or after (none: null).
   */
  bumpBack: number | null;
  /** The Octave: notes missed, each time one was. */
  notesMissed: number;
  /** Times the player gave the elite's borrowed move its own answer. */
  borrowedAnswers: number;
  /** When each foe went down by the player's side, in seconds, in order. */
  foeDowns: number[];
  /** The Keeper's own raid feat was done. */
  keeperFeat: boolean;
  /** Goes of the Keeper's story phase that were lost. */
  phaseMisses: number;
  /** The escort's lowest share of health (1 when the stage has none). */
  escortLowest: number;
  /** The whole stage's count of the player's own play. */
  deeds: StoryDeeds;
}

/** Facts before anything happened: what a room starts counting from. */
export const freshFightFacts = (champion: CharacterId): StoryFightFacts => ({
  won: false,
  seconds: 0,
  champion,
  downs: 0,
  allyDowns: {},
  rounds: [],
  waves: [],
  ultimatesLanded: 0,
  ultimatesCast: 0,
  hazardHits: 0,
  hazardOnFoes: 0,
  pillars: 0,
  borrowedHits: 0,
  bumpBack: null,
  notesMissed: 0,
  borrowedAnswers: 0,
  foeDowns: [],
  keeperFeat: false,
  phaseMisses: 0,
  escortLowest: 1,
  deeds: freshDeeds(),
});

const sum = (xs: readonly number[]) => xs.reduce((n, x) => n + x, 0);

/** Whether `count` of these times (in order) fall within `seconds` of each other. */
const within = (times: readonly number[], count: number, seconds: number) =>
  times.some(
    (from, i) =>
      i + count <= times.length &&
      times[i + count - 1] - from <= seconds + 1e-6,
  );

/** Whether the fight met one goal (any goal, the first star's included). */
export function goalMet(goal: StarGoal, f: StoryFightFacts): boolean {
  if (!f.won) return false;
  const wonRounds = f.rounds.filter((r) => r.won);
  switch (goal.kind) {
    case "clear":
      return true;
    case "under":
    // First Tussle's clock stops when the headbutt lands.
    case "lands-under":
      return f.seconds <= goal.seconds;
    case "last-wave-under":
      return f.waves.length > 0 && f.waves[f.waves.length - 1] <= goal.seconds;
    case "each-wave-under":
      return f.waves.length > 0 && f.waves.every((s) => s <= goal.seconds);
    case "no-down":
      return f.downs === 0;
    case "team-no-down":
      return f.downs === 0 && sum(Object.values(f.allyDowns)) === 0;
    case "ally-no-down":
      return goal.allies.every((a) => (f.allyDowns[a] ?? 0) === 0);
    case "every-round":
      return f.rounds.length > 0 && f.rounds.every((r) => r.won);
    case "round-above":
      return wonRounds.some((r) => r.healthLeft > goal.health);
    case "round-from-below":
      return wonRounds.some((r) => 1 - r.lowest > goal.health);
    case "all-kos-in-round":
      return wonRounds.some((r) => r.foes > 0 && r.kosByPlayer >= r.foes);
    case "rounds-on-circle":
      return f.rounds.length > 0 && f.rounds.every((r) => r.won && r.onCircle);
    case "ultimate":
      return f.ultimatesLanded >= goal.times;
    case "team-ultimates-in-round":
      return wonRounds.some(
        (r) =>
          r.playerUltimates > 0 &&
          r.allyUltimates.length > 0 &&
          r.allyUltimates.every((n) => n > 0),
      );
    case "no-ultimate":
      return f.ultimatesCast === 0;
    case "hazard-hits":
      return f.hazardHits <= goal.most;
    case "hazard-on-enemy":
      return f.hazardOnFoes >= goal.times;
    case "pillars":
      return f.pillars >= goal.times;
    case "skill-hits": {
      const few = (d: StoryDeeds) =>
        (d.skillHits[goal.skill] ?? 0) <= goal.most;
      return goal.inRound ? wonRounds.some((r) => few(r.deeds)) : few(f.deeds);
    }
    case "bank-gems":
      return f.rounds.some(
        ({ deeds }) =>
          deeds.gemsBanked >= goal.times && !(goal.kept && deeds.gemsLost > 0),
      );
    case "orbs-taken":
      return goal.inRound
        ? f.rounds.some((r) => r.deeds.orbs >= goal.times)
        : f.deeds.orbs >= goal.times;
    case "no-dash":
      return goal.inRound
        ? wonRounds.some((r) => r.deeds.dashes === 0)
        : f.deeds.dashes === 0;
    case "kos-within":
      return within(f.foeDowns, goal.kos, goal.seconds);
    case "round-elements":
      return (
        new Set(wonRounds.map((r) => CHARACTERS[r.champion].element)).size >=
        goal.times
      );
    case "answer-borrowed":
      return f.borrowedAnswers >= goal.times;
    case "keeper-feat":
      return f.keeperFeat;
    case "first-try":
      return f.phaseMisses === 0;
    case "escort-above":
      return f.escortLowest > goal.health;
    case "dodge-borrowed":
      return f.borrowedHits === 0;
    case "no-note-missed":
      return f.notesMissed === 0;
    case "bump-back":
      return f.bumpBack !== null && f.bumpBack <= goal.seconds;
    case "champion-of":
      return goal.ids.includes(f.champion);
  }
}

/**
 * The star bits a fight earns by a stage's three goals: 0 for a loss, the
 * first star for a win, and each further goal the fight met.
 */
export function judgeStars(
  goals: readonly [StarGoal, StarGoal, StarGoal],
  f: StoryFightFacts,
): number {
  if (!f.won) return 0;
  return starsOf([true, goalMet(goals[1], f), goalMet(goals[2], f)]);
}
