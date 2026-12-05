/**
 * Casting for the duel promo (scripts/pvp-video/README.md): plays many
 * duels of two Expert bots with no drawing and scores each whole match for
 * how good it is to watch from the first countdown to the winner, at a
 * length that fits a Reel.
 *
 *   npx tsx scripts/pvp-video/cast-duel.ts <matches> [out.json]
 *
 * CAST_SEED (default 1) picks another set of matches; CAST_PICKS (a,b)
 * plays one line-up, CAST_ARENA one map.
 *
 * A match scores for a close score line (3–2 best, a comeback from 0–2
 * better still), and in each round for a close finish, a winner who came
 * back from low, the lead changing hands, ultimates, and play that reads
 * as a person's: orbs taken (healing and energy only come 12 s in, so a
 * round over in 8 s never shows one), dashes and jumps out of the way, and
 * rounds long enough to see it (14–30 s). It loses for quiet stretches,
 * rounds over in a flurry, and running past a Reel's length.
 */
import { writeFileSync } from "node:fs";
import {
  ARENA_ROTATION,
  FIGHTER_IDS,
  RULES,
  type ArenaId,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import { RITE_DELAY, promoArena, promoTick } from "./match.ts";

const matches = +(process.argv[2] ?? 50);
const out = process.argv[3];
const base = +(process.env.CAST_SEED ?? 1);
const fixed = process.env.CAST_PICKS?.split(",") as CharacterId[] | undefined;
const dt = 1 / RULES.tick;
/** The Reel around the match: the versus card, the result, the end card. */
const FRAME_SECONDS = 2.5 + 3 + 4;

export type DuelRound = {
  startTick: number;
  endTick: number;
  seconds: number;
  winner: number | null;
  /** Seconds into the round: [seconds, player]. */
  ults: [number, number][];
  parts: Record<string, number>;
};
export type MatchScore = {
  kind: "match";
  mode: "duel";
  seed: number;
  match: number;
  arena: string;
  picks: CharacterId[];
  /** The tick the match finished on (its last). */
  endTick: number;
  /** Seconds of the match, countdown to the last blow; and of the Reel. */
  seconds: number;
  reelSeconds: number;
  winner: number | null;
  line: string;
  score: number;
  parts: Record<string, number>;
  rounds: DuelRound[];
};

let lcg = base * 2654435761;
const rand = () => (lcg = (lcg * 1664525 + 1013904223) >>> 0) / 4294967296;

const results: MatchScore[] = [];
for (let m = 0; m < matches; m++) {
  const pool = [...FIGHTER_IDS];
  const picks: CharacterId[] =
    fixed ??
    Array.from(
      { length: 2 },
      () => pool.splice(Math.floor(rand() * pool.length), 1)[0],
    );
  const arenaId = (process.env.CAST_ARENA ??
    ARENA_ROTATION[Math.floor(rand() * ARENA_ROTATION.length)]) as ArenaId;
  const arena = promoArena(base, m, picks, arenaId, "duel");

  const rounds: DuelRound[] = [];
  let live: {
    startTick: number;
    full: number[];
    hp: number[][];
    ults: [number, number][];
    damage: number[];
    orbs: number;
    dodges: number;
  } | null = null;
  const finish = (t: number) => {
    if (!live) return;
    const l = live;
    live = null;
    const n = l.hp.length;
    const alive = arena.players
      .map((p, i) => (!p.out && p.hp > 0 ? i : -1))
      .filter((i) => i >= 0);
    const winner = alive.length === 1 ? alive[0] : null;
    const frac = (k: number, i: number) => l.hp[k][i] / l.full[i];
    const parts: Record<string, number> = {};
    if (winner !== null) {
      let low = 1;
      for (let k = 0; k < n; k++) low = Math.min(low, frac(k, winner));
      parts.closeFinish = 10 * (1 - frac(n - 1, winner));
      parts.comeback = 20 * Math.max(0, 0.5 - low);
      let leader = -1,
        changes = 0;
      for (let k = 0; k < n; k += 15) {
        const best = frac(k, 0) >= frac(k, 1) ? 0 : 1;
        if (
          best !== leader &&
          (leader < 0 || frac(k, best) - frac(k, leader) > 0.08)
        ) {
          if (leader >= 0) changes++;
          leader = best;
        }
      }
      parts.leadChanges = 2 * Math.min(changes, 4);
      parts.ults = 1.5 * Math.min(l.ults.length, 4);
    }
    // Like a person: taking the orbs, and getting out of the way.
    parts.orbs = 4 * Math.min(l.orbs, 3);
    parts.dodges = 0.3 * Math.min(l.dodges, 12);
    // Long enough to see it, not over in a flurry.
    const secs = n * dt;
    parts.pace =
      secs < 10
        ? -1.5 * (10 - secs)
        : secs < 14
          ? 0
          : secs <= 30
            ? 3
            : -0.5 * (secs - 30);
    let quiet = 0,
      run = 0;
    for (const d of l.damage) {
      run = d > 1 ? 0 : run + dt;
      quiet = Math.max(quiet, run);
    }
    parts.quiet = -2 * Math.max(0, quiet - 3);
    rounds.push({
      startTick: l.startTick,
      endTick: t,
      seconds: +(n * dt).toFixed(1),
      winner,
      ults: l.ults.map(([s, p]) => [+s.toFixed(2), p]),
      parts: Object.fromEntries(
        Object.entries(parts).map(([k, v]) => [k, +v.toFixed(1)]),
      ),
    });
  };

  let t = 0,
    seen = 0;
  for (; t < 30 * 60 * 10 && arena.phase !== "finished"; t++) {
    const before = arena.players.map((p) => p.hp);
    const ultBefore = arena.players.map((p) => p.ult ?? 0);
    const orbsBefore = arena.orbs.length;
    promoTick(arena);
    if (arena.phase !== "playing") {
      finish(t);
      continue;
    }
    live ??= {
      startTick: t,
      full: arena.players.map((p) => p.hp),
      hp: [],
      ults: [],
      damage: [],
      orbs: 0,
      dodges: 0,
    };
    const l = live;
    if (orbsBefore > arena.orbs.length)
      l.orbs += orbsBefore - arena.orbs.length;
    for (const e of arena.events)
      if (e.id > seen) {
        seen = e.id;
        if (e.kind === "dash" || e.kind === "jump") l.dodges++;
      }
    const s = l.hp.length * dt;
    l.hp.push(arena.players.map((p) => Math.max(0, p.out ? 0 : p.hp)));
    l.damage.push(
      arena.players.reduce(
        (sum, p, i) => sum + Math.max(0, before[i] - p.hp),
        0,
      ),
    );
    arena.players.forEach((p, i) => {
      if (ultBefore[i] >= RULES.ultMax && (p.ult ?? 0) < RULES.ultMax * 0.3)
        l.ults.push([s, i]);
    });
  }
  finish(t);

  const wins = [0, 1].map((i) => rounds.filter((r) => r.winner === i).length);
  const winner =
    arena.phase === "finished"
      ? arena.players.findIndex((p) => p.id === arena.winner)
      : null;
  const seconds = t * dt;
  const reelSeconds = seconds + FRAME_SECONDS;
  const parts: Record<string, number> = {};
  if (winner === null || winner < 0 || rounds.some((r) => r.winner === null)) {
    parts.reject = -100;
  } else {
    const loser = 1 - winner;
    parts.line = [0, 12, 25][Math.min(2, wins[loser])];
    // The winner was 0–2 down.
    const firstTwo = rounds.slice(0, 2).map((r) => r.winner);
    parts.reverseSweep = firstTwo.every((w) => w === loser) ? 15 : 0;
    parts.rounds = rounds.reduce(
      (sum, r) => sum + Object.values(r.parts).reduce((a, b) => a + b, 0),
      0,
    );
    // Up to two minutes: room for longer rounds, short of losing people.
    parts.length =
      reelSeconds > 120
        ? -1.5 * (reelSeconds - 120)
        : reelSeconds < 60
          ? -(60 - reelSeconds)
          : 0;
  }
  results.push({
    kind: "match",
    mode: "duel",
    seed: base,
    match: m,
    arena: arenaId,
    picks,
    endTick: t,
    seconds: +seconds.toFixed(1),
    reelSeconds: +reelSeconds.toFixed(1),
    winner,
    line: `${wins[0]}-${wins[1]}`,
    score: +Object.values(parts)
      .reduce((a, b) => a + b, 0)
      .toFixed(1),
    parts: Object.fromEntries(
      Object.entries(parts).map(([k, v]) => [k, +v.toFixed(1)]),
    ),
    rounds,
  });
}

results.sort((a, b) => b.score - a.score);
if (out) writeFileSync(out, JSON.stringify(results, null, 1));
for (const r of results.slice(0, 12))
  console.log(
    `${r.score.toString().padStart(6)}  m${r.match} ${r.arena.padEnd(13)} ${r.picks.join(" v ").padEnd(22)} ${r.line} win=${r.winner} ${r.seconds}s (reel ${r.reelSeconds}s) rounds ${r.rounds.map((x) => x.seconds).join("/")}  ${JSON.stringify(r.parts)}`,
  );
console.log(
  `${results.length} matches; rite taken ${RITE_DELAY} s into each break`,
);
