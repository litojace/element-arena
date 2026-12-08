/**
 * Casting for a whole-match Reel (scripts/pvp-video/README.md): plays many
 * matches of Expert bots with no drawing and scores each whole match for
 * how good it is to watch from the first countdown to the winner, at a
 * length that fits a Reel.
 *
 *   CAST_MODE=duel|teams|ffa npx tsx scripts/pvp-video/cast-match.ts <matches> [out.json]
 *
 * CAST_MODE (default duel): a 1v1 duel, a 2v2 ("teams", the arena's own
 * name for it) or a free-for-all of four. CAST_SEED (default 1) picks
 * another set of matches; CAST_PICKS (a,b or a,b,c,d, in seat order: in a
 * 2v2 seats 1 and 3 are Blue, 2 and 4 Red) plays one line-up, CAST_ARENA
 * one map.
 *
 * Everything is scored by side (a fighter in a duel or a free-for-all, a
 * team in a 2v2; a side's health is its members' together). A match scores
 * for a close score line (3–2 best, a comeback from 0–2 better still), and
 * in each round for a close finish, a winner who came back from low, the
 * lead changing hands, ultimates (more when several go off together), and
 * play that reads as a person's: orbs taken (healing and energy only come
 * 12 s in, so a round over in 8 s never shows one), dashes and jumps out of
 * the way, and rounds long enough to see it (14–30 s). A 2v2 round scores
 * for a clutch too (a team that won a fighter down, more from one against
 * two), and a free-for-all round for a last duel with both low. It loses
 * for quiet stretches, rounds over in a flurry, and running past a Reel's
 * length.
 */
import { writeFileSync } from "node:fs";
import {
  ARENA_ROTATION,
  FIGHTER_IDS,
  RULES,
  type ArenaId,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import {
  MODE_SEATS,
  RITE_DELAY,
  promoArena,
  promoTick,
  roundSide,
  type PromoMode,
} from "./match.ts";

const matches = +(process.argv[2] ?? 50);
const out = process.argv[3];
const base = +(process.env.CAST_SEED ?? 1);
const mode = (process.env.CAST_MODE ?? "duel") as PromoMode;
if (!(mode in MODE_SEATS)) throw new Error(`CAST_MODE: duel, teams or ffa`);
const seats = MODE_SEATS[mode];
const fixed = process.env.CAST_PICKS?.split(",") as CharacterId[] | undefined;
if (fixed && fixed.length !== seats)
  throw new Error(`CAST_PICKS: ${seats} fighters for ${mode}`);
const dt = 1 / RULES.tick;
/** The Reel around the match: the versus card, the result, the end card. */
const FRAME_SECONDS = 2.5 + 3 + 4;

export type MatchRound = {
  startTick: number;
  endTick: number;
  seconds: number;
  /** The side that took it (team, or seat in a free-for-all), or null. */
  winner: number | null;
  /** Seconds into the round: [seconds, seat]. */
  ults: [number, number][];
  parts: Record<string, number>;
};
export type MatchScore = {
  kind: "match";
  mode: PromoMode;
  seed: number;
  match: number;
  arena: string;
  picks: CharacterId[];
  /** Each seat's side (team in a duel or 2v2, its own in a free-for-all). */
  sides: number[];
  /** The tick the match finished on (its last). */
  endTick: number;
  /** Seconds of the match, countdown to the last blow; and of the Reel. */
  seconds: number;
  reelSeconds: number;
  /** The side that won the match, or null. */
  winner: number | null;
  /** Round wins by side ("3-2", or "3-1-1-0" in a free-for-all). */
  line: string;
  score: number;
  parts: Record<string, number>;
  rounds: MatchRound[];
};

let lcg = base * 2654435761;
const rand = () => (lcg = (lcg * 1664525 + 1013904223) >>> 0) / 4294967296;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

const results: MatchScore[] = [];
for (let m = 0; m < matches; m++) {
  const pool = [...FIGHTER_IDS];
  const picks: CharacterId[] =
    fixed ??
    Array.from(
      { length: seats },
      () => pool.splice(Math.floor(rand() * pool.length), 1)[0],
    );
  const arenaId = (process.env.CAST_ARENA ??
    ARENA_ROTATION[Math.floor(rand() * ARENA_ROTATION.length)]) as ArenaId;
  const arena = promoArena(base, m, picks, arenaId, mode, true);
  const sideOf = arena.players.map((p) => arena.teamOf(p));
  const sideIds = [...new Set(sideOf)];
  const members = (side: number) =>
    sideOf.flatMap((s, i) => (s === side ? [i] : []));

  const rounds: MatchRound[] = [];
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
    const winner = roundSide(arena);
    // A side's health share: its members' health over their full health.
    const frac = (k: number, side: number) =>
      sum(members(side).map((i) => l.hp[k][i])) /
      sum(members(side).map((i) => l.full[i]));
    const standing = (k: number, side: number) =>
      members(side).filter((i) => l.hp[k][i] > 0).length;
    const parts: Record<string, number> = {};
    if (winner !== null && n > 0) {
      let low = 1;
      for (let k = 0; k < n; k++) low = Math.min(low, frac(k, winner));
      parts.closeFinish = 10 * (1 - frac(n - 1, winner));
      parts.comeback = 20 * Math.max(0, 0.5 - low);
      // The lead: the healthiest side still standing, changing hands.
      let leader = -1,
        changes = 0;
      for (let k = 0; k < n; k += 15) {
        const up = sideIds.filter((s) => standing(k, s) > 0);
        const best = up.sort((a, b) => frac(k, b) - frac(k, a))[0];
        if (
          best !== undefined &&
          best !== leader &&
          (leader < 0 ||
            standing(k, leader) === 0 ||
            frac(k, best) - frac(k, leader) > 0.08)
        ) {
          if (leader >= 0) changes++;
          leader = best;
        }
      }
      parts.leadChanges = 2 * Math.min(changes, 4);
      parts.ults = 1.5 * Math.min(l.ults.length, seats === 2 ? 4 : 8);
      if (seats > 2) {
        let together = 0;
        l.ults.forEach(([s], i) => {
          if (l.ults.some(([o], j) => j !== i && Math.abs(o - s) < 1.5))
            together++;
        });
        parts.ultsTogether = 1.5 * Math.min(together, 6);
      }
      if (mode === "teams") {
        // A clutch: the winners a fighter down, best of all one against two.
        let down = 0,
          oneVsTwo = false;
        for (let k = 0; k < n; k++) {
          const mine = standing(k, winner);
          down = Math.max(down, members(winner).length - mine);
          if (mine === 1 && standing(k, 1 - winner) === 2) oneVsTwo = true;
        }
        parts.clutch = oneVsTwo ? 10 : down ? 4 : 0;
      }
      if (mode === "ffa") {
        // The last duel: both fighters' health when the third-to-last fell.
        const order: number[] = [];
        for (let k = 0; k < n; k++)
          for (let i = 0; i < seats; i++)
            if (l.hp[k][i] <= 0 && !order.includes(i)) order.push(i);
        if (order.length >= 2) {
          const k = (() => {
            for (let j = 0; j < n; j++)
              if (order.slice(0, 2).every((i) => l.hp[j][i] <= 0)) return j;
            return n - 1;
          })();
          const pair = [0, 1, 2, 3].filter(
            (i) => !order.slice(0, 2).includes(i),
          );
          parts.lastDuel =
            12 * (1 - Math.max(...pair.map((i) => l.hp[k][i] / l.full[i])));
        }
      }
    }
    // Like a person: taking the orbs, and getting out of the way.
    parts.orbs = 4 * Math.min(l.orbs, 3);
    parts.dodges = 0.3 * Math.min(l.dodges, seats === 2 ? 12 : 20);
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
        (total, p, i) => total + Math.max(0, before[i] - p.hp),
        0,
      ),
    );
    arena.players.forEach((p, i) => {
      if (ultBefore[i] >= RULES.ultMax && (p.ult ?? 0) < RULES.ultMax * 0.3)
        l.ults.push([s, i]);
    });
  }
  finish(t);

  const wins = sideIds.map((s) => rounds.filter((r) => r.winner === s).length);
  const winner = arena.phase === "finished" ? (arena.winnerTeam ?? null) : null;
  const seconds = t * dt;
  const reelSeconds = seconds + FRAME_SECONDS;
  const parts: Record<string, number> = {};
  if (winner === null || rounds.some((r) => r.winner === null)) {
    parts.reject = -100;
  } else {
    // The closest runner-up's round wins.
    const runnerUp = Math.max(
      ...sideIds.filter((s) => s !== winner).map((s) => wins[s]),
    );
    parts.line = [0, 12, 25][Math.min(2, runnerUp)];
    // The winner was 0–2 down to one side.
    const firstTwo = rounds.slice(0, 2).map((r) => r.winner);
    parts.reverseSweep =
      firstTwo.length === 2 &&
      firstTwo[0] === firstTwo[1] &&
      firstTwo[0] !== winner
        ? 15
        : 0;
    parts.rounds = sum(rounds.map((r) => sum(Object.values(r.parts))));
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
    mode,
    seed: base,
    match: m,
    arena: arenaId,
    picks,
    sides: sideOf,
    endTick: t,
    seconds: +seconds.toFixed(1),
    reelSeconds: +reelSeconds.toFixed(1),
    winner,
    line: wins.join("-"),
    score: +sum(Object.values(parts)).toFixed(1),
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
    `${r.score.toString().padStart(6)}  m${r.match} ${r.arena.padEnd(13)} ${r.picks.join(" ").padEnd(36)} ${r.line} win=${r.winner} ${r.seconds}s (reel ${r.reelSeconds}s) rounds ${r.rounds.map((x) => x.seconds).join("/")}  ${JSON.stringify(r.parts)}`,
  );
console.log(
  `${results.length} ${mode} matches; rite taken ${RITE_DELAY} s into each break`,
);
