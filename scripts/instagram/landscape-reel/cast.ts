/**
 * Casts the sideways Reel's match (README.md here): plays many free-for-alls
 * with no drawing and writes down each deciding round where at least three of
 * the four needed only that round to win the match.
 *
 *   npx tsx scripts/instagram/landscape-reel/cast.ts <seed> <matches> <out.json> [champion]
 *
 * With a champion, every match has it.
 * choose.ts then finds the best stretch among them.
 */
import { writeFileSync } from "node:fs";
import {
  ARENA_ROTATION,
  FIGHTER_IDS,
  RULES,
} from "../../../packages/shared/src/index";
import { playMatch, type Match } from "./bots";
import type { CastRound } from "./cast-round";
import { RoundLog } from "./round-log";

const [seed, matches, out] = [
  Number(process.argv[2]),
  Number(process.argv[3]),
  process.argv[4],
];
if (!out) throw new Error("cast: <seed> <matches> <out.json> [champion]");
const always = FIGHTER_IDS.find((id) => id === process.argv[5]);
if (process.argv[5] && !always)
  throw new Error(`cast: no champion "${process.argv[5]}"`);

/** A match longer than this many ticks is not worth waiting for. */
const LONGEST = RULES.tick * 60 * 15;
/** How many of the four must be one round from winning. */
const AT_STAKE = 3;

let lcg = seed * 2654435761;
const rand = () => (lcg = (lcg * 1664525 + 1013904223) >>> 0) / 4294967296;

const kept: CastRound[] = [];
for (let match = 0; match < matches; match++) {
  const pool = [...FIGHTER_IDS];
  if (always) pool.splice(pool.indexOf(always), 1);
  const of: Match = {
    seed,
    match,
    picks: Array.from({ length: 4 }, (_, seat) =>
      always && seat === 1
        ? always
        : pool.splice(Math.floor(rand() * pool.length), 1)[0],
    ),
    arena: ARENA_ROTATION[Math.floor(rand() * ARENA_ROTATION.length)],
  };
  const arena = playMatch(of);
  let log: RoundLog | null = null;
  for (let t = 0; t < LONGEST && arena.phase !== "finished"; t++) {
    arena.tick();
    // (The tick may have ended the match, which its type cannot know.)
    const phase: string = arena.phase;
    if (phase !== "playing" && phase !== "finished") {
      log = null;
      continue;
    }
    const atStake = arena.teamScores.filter(
      (n: number) => n === arena.roundsToWin - 1,
    ).length;
    if (!log && phase === "playing" && atStake >= AT_STAKE)
      log = new RoundLog(arena, t);
    log?.add(arena);
  }
  if (log && arena.phase === "finished") {
    kept.push({ of, ...log.done(arena) });
    writeFileSync(out, JSON.stringify(kept));
  }
  if (match % 20 === 19)
    console.log(`${match + 1} matches, ${kept.length} deciding rounds`);
}
writeFileSync(out, JSON.stringify(kept));
console.log(`done: ${kept.length} deciding rounds from ${matches} matches`);
