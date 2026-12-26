/**
 * Casting for the PvP promo video (scripts/pvp-video/README.md): plays many
 * free-for-all matches of four Expert bots with no drawing, scores every
 * round for how exciting it is to watch, and prints the best.
 *
 *   npx tsx scripts/pvp-video/cast.ts <matches> [out.json]
 *
 * CAST_SEED (default 1) picks another set of matches; CAST_PICKS
 * (a,b,c,d) plays one line-up instead of random ones.
 *
 * A round's score adds up what makes a fight good to watch: a last duel with
 * both low, a winner who came back from low health, the lead changing hands,
 * ultimates (more when several go off together), everyone still in when the
 * first falls, no quiet stretches, and a length that fits a clip (18–50 s).
 */
import { writeFileSync } from "node:fs";
import {
  ARENA_ROTATION,
  FIGHTER_IDS,
  RULES,
  type ArenaId,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import { promoArena } from "./match.ts";

const matches = +(process.argv[2] ?? 50);
const out = process.argv[3];
const base = +(process.env.CAST_SEED ?? 1);
const fixed = process.env.CAST_PICKS?.split(",") as CharacterId[] | undefined;
const dt = 1 / RULES.tick;

export type RoundScore = {
  seed: number;
  match: number;
  round: number;
  arena: string;
  picks: CharacterId[];
  /** Ticks from the arena's first tick to this round's first playing tick. */
  startTick: number;
  endTick: number;
  seconds: number;
  winner: number | null;
  score: number;
  parts: Record<string, number>;
  /** Seconds into the round of each ultimate: [seconds, player]. */
  ults: [number, number][];
  /** Seconds into the round of each knockout: [seconds, player]. */
  kos: [number, number][];
};

let lcg = base * 2654435761;
const rand = () => (lcg = (lcg * 1664525 + 1013904223) >>> 0) / 4294967296;

const rounds: RoundScore[] = [];
for (let m = 0; m < matches; m++) {
  const pool = [...FIGHTER_IDS];
  const picks: CharacterId[] =
    fixed ??
    Array.from(
      { length: 4 },
      () => pool.splice(Math.floor(rand() * pool.length), 1)[0],
    );
  // One of the PvP maps, the same for every round (CAST_ARENA picks one).
  const arenaId = (process.env.CAST_ARENA ??
    ARENA_ROTATION[Math.floor(rand() * ARENA_ROTATION.length)]) as ArenaId;
  const arena = promoArena(base, m, picks, arenaId);

  type Live = {
    startTick: number;
    full: number[];
    hp: number[][];
    lastUlt: number[];
    ults: [number, number][];
    kos: [number, number][];
    out: boolean[];
    damage: number[];
  };
  let live: Live | null = null;
  const finish = (endTick: number) => {
    if (!live) return;
    const l = live;
    live = null;
    const n = l.hp.length;
    const seconds = n * dt;
    const alive = arena.players
      .map((p, i) => (!p.out && p.hp > 0 ? i : -1))
      .filter((i) => i >= 0);
    const winner = alive.length === 1 ? alive[0] : null;
    const frac = (t: number, i: number) => l.hp[t][i] / l.full[i];
    const parts: Record<string, number> = {};
    if (winner === null || n < 10) {
      parts.reject = -100;
    } else {
      // The last duel: both fighters' health when the third-to-last fell.
      const third = l.kos[1];
      if (third) {
        const t = Math.min(n - 1, Math.round(third[0] / dt));
        const pair = [0, 1, 2, 3].filter(
          (i) => !l.kos.slice(0, 2).some(([, p]) => p === i),
        );
        const lows = pair.map((i) => frac(t, i));
        parts.lastDuel = 30 * (1 - Math.max(...lows));
        parts.duelLength = Math.min(12, 2 * (seconds - third[0]));
      }
      // The winner came back from low.
      let low = 1;
      for (let t = 0; t < n; t++) low = Math.min(low, frac(t, winner));
      parts.comeback = 25 * Math.max(0, 0.5 - low) * 2;
      parts.closeFinish = 10 * (1 - frac(n - 1, winner));
      // The lead (highest health share among those standing) changing hands.
      let leader = -1,
        changes = 0;
      for (let t = 0; t < n; t += 15) {
        const standing = [0, 1, 2, 3].filter((i) => l.hp[t][i] > 0);
        const best = standing.sort((a, b) => frac(t, b) - frac(t, a))[0];
        if (
          best !== leader &&
          (leader < 0 ||
            l.hp[t][leader] <= 0 ||
            frac(t, best) - frac(t, leader) > 0.08)
        ) {
          if (leader >= 0) changes++;
          leader = best;
        }
      }
      parts.leadChanges = 4 * Math.min(changes, 6);
      parts.ults = 3 * Math.min(l.ults.length, 8);
      let together = 0;
      l.ults.forEach(([s], i) => {
        if (l.ults.some(([o], j) => j !== i && Math.abs(o - s) < 1.5))
          together++;
      });
      parts.ultsTogether = 3 * Math.min(together, 6);
      const first = l.kos[0]?.[0] ?? seconds;
      parts.firstKoLate = 12 * Math.min(1, first / Math.max(1, seconds) / 0.4);
      // The longest stretch with almost no damage dealt.
      let quiet = 0,
        run = 0;
      for (const d of l.damage) {
        run = d > 2 ? 0 : run + dt;
        quiet = Math.max(quiet, run);
      }
      parts.quiet = -4 * Math.max(0, quiet - 2.5);
      parts.length =
        seconds < 18
          ? -3 * (18 - seconds)
          : seconds > 50
            ? -1 * (seconds - 50)
            : 0;
    }
    rounds.push({
      seed: base,
      match: m,
      round: arena.round,
      arena: arena.arenaId,
      picks,
      startTick: l.startTick,
      endTick,
      seconds: +seconds.toFixed(1),
      winner,
      score: +Object.values(parts)
        .reduce((a, b) => a + b, 0)
        .toFixed(1),
      parts: Object.fromEntries(
        Object.entries(parts).map(([k, v]) => [k, +v.toFixed(1)]),
      ),
      ults: l.ults.map(([s, p]) => [+s.toFixed(2), p]),
      kos: l.kos.map(([s, p]) => [+s.toFixed(2), p]),
    });
  };

  for (let t = 0; t < 30 * 60 * 15 && arena.phase !== "finished"; t++) {
    const before = arena.players.map((p) => p.hp);
    const ultBefore = arena.players.map((p) => p.ult ?? 0);
    arena.tick();
    if (arena.phase !== "playing") {
      if (live) finish(t);
      continue;
    }
    if (!live)
      live = {
        startTick: t,
        full: arena.players.map((p) => p.hp),
        hp: [],
        lastUlt: [0, 0, 0, 0],
        ults: [],
        kos: [],
        out: arena.players.map(() => false),
        damage: [],
      };
    const l = live as Live;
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
      const gone = p.out || p.hp <= 0;
      if (gone && !l.out[i]) {
        l.out[i] = true;
        l.kos.push([s, i]);
      }
    });
  }
  if (live) finish(-1);
}

rounds.sort((a, b) => b.score - a.score);
if (out) writeFileSync(out, JSON.stringify(rounds, null, 1));
for (const r of rounds.slice(0, 12))
  console.log(
    `${r.score.toString().padStart(6)}  m${r.match} r${r.round} ${r.arena.padEnd(15)} ${r.seconds}s  ${r.picks.join(",")}  win=${r.winner}  ult=${r.ults.length}  ${JSON.stringify(r.parts)}`,
  );
console.log(`${rounds.length} rounds from ${matches} matches`);
