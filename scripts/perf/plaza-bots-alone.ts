/**
 * Orb Ball with only its four bots: how often they score, and whether the
 * two sides are even.
 *
 *   npx tsx scripts/perf/plaza-bots-alone.ts 100   # so many half-hours
 *
 * Each half-hour is another match: the server's own PitchGame with its dice
 * seeded. One match says little (8-3 is common among even sides): look at
 * many (docs/orb-ball.md, "The bots alone").
 */
import {
  PitchGame,
  pitchVisitor,
  type PitchPlayer,
} from "../../apps/server/src/plaza-pitch.js";
import { PLAZA, plazaBody } from "../../packages/shared/src/plaza.js";
import {
  PLAZA_BALL_RULES,
  type Way,
} from "../../packages/shared/src/plaza-ball.js";

const MINUTES = 30;

/** The same dice (0 to 1) for the same seed. */
export function seededDice(seed: number) {
  let n = seed * 7919 + 13;
  return () => (n = (n * 16807) % 2147483647) / 2147483647;
}

/** A new match with nobody but its bots. */
export function newMatch(random: () => number) {
  let id = 1;
  return new PitchGame(1, 0, () => id++, random);
}

/** Somebody who only stands there. */
function standsAt({ x, y }: Way): PitchPlayer {
  const pitch = pitchVisitor(PLAZA_BALL_RULES);
  pitch.log.push(0, plazaBody(x, y), { x: 0, y: 0 });
  return { key: "ann", id: 99, pitch };
}

/** So many half-hours: each one's score, and when each goal fell (s after
 * the one before). `standing`: somebody stands there all along. */
export function botsAlone(matches: number, standing?: Way) {
  const scores: [number, number][] = [],
    waits: number[] = [],
    tick = 1000 / PLAZA.tick;
  for (let seed = 1; seed <= matches; seed++) {
    const game = newMatch(seededDice(seed));
    const who = standing ? [standsAt(standing)] : [];
    let last = 0;
    for (let t = tick; t <= MINUTES * 60_000; t += tick)
      for (const _ of game.step(t, who)) {
        waits.push((t - last) / 1000);
        last = t;
      }
    scores.push([...game.score]);
  }
  const blue = scores.reduce((n, s) => n + s[0], 0),
    goals = waits.length;
  return {
    scores,
    waits,
    goals,
    /** A goal every so many seconds. */
    every: (matches * MINUTES * 60) / goals,
    /** Blue's share of the goals, and its 95% margin (0 to 1). */
    blue: blue / goals,
    margin: 1.96 * Math.sqrt(((blue / goals) * (1 - blue / goals)) / goals),
  };
}

if (process.argv[1]?.endsWith("plaza-bots-alone.ts")) {
  const n = Number(process.argv[2] ?? 100),
    { scores, waits, goals, every, blue, margin } = botsAlone(n),
    sorted = [...waits].sort((a, b) => a - b),
    at = (share: number) => Math.round(sorted[Math.floor(goals * share)]);
  console.log(`${n} half-hours, ${goals} goals:`, {
    "a goal every (s)": +every.toFixed(1),
    "half of them within (s)": at(0.5),
    "nine in ten within (s)": at(0.9),
    "blue's share (%)": `${(blue * 100).toFixed(1)} ± ${(margin * 100).toFixed(1)}`,
    "different scores": new Set(scores.map(String)).size,
  });
}
