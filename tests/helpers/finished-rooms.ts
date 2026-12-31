/**
 * Finished rooms for the results' tests: the server's own rooms, stopped at
 * their end, as the client gets them.
 */
import { Arena } from "../../apps/server/src/simulation";
import { RaidArena } from "../../apps/server/src/raid";
import { createSpireArena } from "../../apps/server/src/spire";
import type { Snapshot } from "../../packages/shared/src/index";

const NAMES = ["Mimi", "Kai", "Nova", "Pip"];
export const REF = "m1";

/** A match over at these scores, one a player ("me" first). */
export function finishedMatch(
  mode: "duel" | "teams" | "ffa",
  scores: number[],
  more: Partial<Snapshot> = {},
): Snapshot {
  const a = new Arena("ROOM", mode);
  NAMES.slice(0, mode === "duel" ? 2 : 4).forEach((name, i) =>
    a.add(i ? `p${i + 1}` : "me", name, "voltkit"),
  );
  const s = structuredClone(a.snapshot());
  const best = Math.max(...scores);
  if (mode === "teams") {
    s.players.forEach((p, i) => (p.team = i % 2));
    s.teamScores = scores;
    s.winnerTeam = scores.indexOf(best);
    s.winner = s.players[s.winnerTeam].id;
  } else {
    s.players.forEach((p, i) => (s.scores[p.id] = scores[i]));
    s.winner = s.players[scores.indexOf(best)].id;
  }
  return { ...s, phase: "finished", matchId: REF, ...more };
}

/** A raid over, cleared or not, with what each raider did. */
export function finishedRaid(
  won: boolean,
  damage: number[],
  more: Partial<NonNullable<Snapshot["raid"]>> = {},
): Snapshot {
  const a = new RaidArena("RAID");
  damage.forEach((_, i) => a.add(i ? `p${i + 1}` : "me", NAMES[i], "voltkit"));
  a.start();
  const s = structuredClone(a.snapshot());
  damage.forEach((n, i) => {
    const id = i ? `p${i + 1}` : "me";
    s.raid!.contributions = {
      ...s.raid!.contributions,
      [id]: {
        ...s.raid!.contributions?.[id],
        damage: n,
        revives: i,
        pillars: 1,
      },
    } as never;
  });
  Object.assign(s.raid!, {
    result: won ? "victory" : "defeat",
    resultId: REF,
    elapsed: 104.6,
    revives: 1,
    downs: 2,
    ...more,
  });
  return { ...s, phase: "finished" };
}

/** A climb over on `floor`, its best floor `best`. */
export function finishedClimb(
  won: boolean,
  floor: number,
  best: number,
  saves: object[] = [],
): Snapshot {
  const a = createSpireArena("SPIRE", Math.ceil(floor / 10));
  a.add("me", "Mimi", "voltkit");
  a.start();
  const s = structuredClone(a.snapshot());
  s.raid!.result = won ? "victory" : "defeat";
  Object.assign(s.raid!.spire!, { floor, best, climbSeconds: 245, saves });
  return { ...s, phase: "finished" };
}

const AT = "2026-12-25T20:00:00Z";
/** The account after an end that paid 250 XP (75, a mission, the Spark). */
export const paidJourney = (ref: string, xp = 260) =>
  ({
    xp,
    recent: [
      { ref, amount: 75, source: "match", at: AT },
      { ref: "2026-12-25:1", amount: 50, source: "mission", at: AT },
      { ref: `match:${ref}`, amount: 75, source: "spark", at: AT },
      { ref: "mission:2026-12-25:1", amount: 50, source: "spark", at: AT },
    ],
    season: {
      id: "2026-12",
      xp: 900,
      week: "2026-W52",
      goals: {},
      completed: [],
      tiers: 30,
      tierXp: 800,
      itemTiers: [5, 12, 20, 30],
    },
    unlocked: [],
  }) as never;
