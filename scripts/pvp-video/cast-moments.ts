/**
 * Casts a Reel by one moment (scripts/pvp-video/README.md, "Casting by a
 * moment"): plays many whole duels of the game's bots with no drawing and
 * writes down every round in which the moment really happens, best first.
 *
 *   npx tsx scripts/pvp-video/cast-moments.ts <moment> <seed> <matches> <out.json>
 *
 * CAST_LEVEL=human|expert|hard (default human) is who plays both seats;
 * CAST_STEADY=0 leaves their walking as it is (brains.ts). CAST_RIVAL=<id>
 * fixes the rival, CAST_ARENA=<id> the court.
 */
import { writeFileSync } from "node:fs";
import {
  ARENA_ROTATION,
  FIGHTER_IDS,
  RULES,
  type ArenaId,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import { brainOf, filmLevel, type FilmLevel } from "./brains.ts";
import { promoArena, promoTick, roundSide } from "./match.ts";
import { closeCall } from "./moments/close-call.ts";
import { pulledBack } from "./moments/pulled-back.ts";
import { swapOntoSeed } from "./moments/swap-onto-seed.ts";
import { Tape, type Finder, type Found, type Round } from "./moments/tape.ts";

export const MOMENTS = {
  "swap-onto-seed": swapOntoSeed,
  "pulled-back": pulledBack,
  "close-call": closeCall,
} satisfies Record<string, Finder>;
export type MomentName = keyof typeof MOMENTS;

/** A duel anyone can play again, the same each time. */
export type DuelOf = {
  seed: number;
  match: number;
  picks: CharacterId[];
  arena: ArenaId;
  level: FilmLevel;
  steady: boolean;
};
export type CastMoment = Found & {
  of: DuelOf;
  round: number;
  startTick: number;
  ticks: number;
};

export const playDuel = (d: DuelOf) =>
  promoArena(
    d.seed,
    d.match,
    d.picks,
    d.arena,
    "duel",
    true,
    brainOf(d.level, d.steady),
  );

/** A match longer than this is given up on (ticks). */
const LONGEST = RULES.tick * 60 * 12;

/** Plays one duel and calls `each` with every round of it. */
export function eachRound(of: DuelOf, each: (round: Round) => void) {
  const arena = playDuel(of);
  let tape: Tape | null = null;
  for (let t = 0; t < LONGEST && arena.phase !== "finished"; t++) {
    const before = arena.serial;
    promoTick(arena);
    const phase: string = arena.phase;
    if (phase === "playing") {
      tape ??= new Tape(arena, t, of.picks, before);
      tape.add(arena);
    } else if (tape) {
      // The tick of the last blow is already the break's.
      tape.add(arena);
      each(tape.done(roundSide(arena)));
      tape = null;
    }
  }
}

function main() {
  const [name, seedArg, countArg, out] = process.argv.slice(2);
  const finder: Finder | undefined = MOMENTS[name as MomentName];
  if (!finder || !out)
    throw new Error(
      `cast-moments: <${Object.keys(MOMENTS).join("|")}> <seed> <matches> <out.json>`,
    );
  const seed = Number(seedArg);
  const { CAST_RIVAL, CAST_ARENA, CAST_STEADY } = process.env;
  const level = filmLevel(process.env.CAST_LEVEL ?? "human");
  const rivals = CAST_RIVAL
    ? [CAST_RIVAL as CharacterId]
    : (finder.rivals ??
      FIGHTER_IDS.filter((id) => !finder.heroes.includes(id)));
  let lcg = seed * 2654435761;
  const rand = () => (lcg = (lcg * 1664525 + 1013904223) >>> 0) / 4294967296;
  const any = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const kept: CastMoment[] = [];
  let rounds = 0;
  for (let match = 0; match < Number(countArg); match++) {
    const hero = any(finder.heroes),
      rival = any(rivals);
    const of: DuelOf = {
      seed,
      match,
      picks: rand() < 0.5 ? [hero, rival] : [rival, hero],
      arena: (CAST_ARENA as ArenaId) ?? any(ARENA_ROTATION),
      level,
      steady: CAST_STEADY !== "0",
    };
    eachRound(of, (round) => {
      rounds++;
      const found = finder.find(round);
      if (found)
        kept.push({
          ...found,
          of,
          round: round.round,
          startTick: round.startTick,
          ticks: round.ticks.length,
        });
    });
  }
  kept.sort((a, b) => b.score - a.score);
  writeFileSync(out, JSON.stringify(kept));
  console.log(`${name}: ${kept.length} of ${rounds} rounds (${level})`);
}

if (process.argv[1]?.endsWith("cast-moments.ts")) main();
