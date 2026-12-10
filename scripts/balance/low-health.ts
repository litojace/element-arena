/**
 * What a bot does when it is nearly out (owner, 10 Dec 2026: "a bot that is
 * almost dead sometimes keeps charging in instead of getting away"). Plays
 * bot matches on random courts and follows every fighter each time its
 * health falls under LOW of its full health, until it is knocked out, the
 * round ends or it is healed back over HEALED. Each such moment ends as one
 * of:
 *
 * - won: its side took the round while it was still standing;
 * - charged: knocked out without ever getting clear (out of every rival's
 *   sight or reach, its basic attack's range + 60 px and at least CLEAR,
 *   for a second);
 * - escaped, died: got clear, but was knocked out later in the moment;
 * - escaped, back: got clear and then hit a rival again (or was healed
 *   over HEALED, or its side took the round);
 * - healed: back over HEALED without having got clear (an orb or a heal
 *   on the spot);
 * - other: the round ended another way (its side lost with it standing:
 *   2v2 and free-for-all).
 *
 * It also reports the rounds' average length (seconds of play) and the
 * share of knockouts with a healing orb on the court.
 *
 *   npx tsx scripts/balance/low-health.ts <duel|teams|ffa> <matches> <level> [out.json]
 *
 * Line-ups come from a fixed seed (LH_SEED, default 777), so main and a
 * branch play the same ones. LH_SHARD="i/n" plays every n-th match from i,
 * for running in parallel; summarise the shards with --sum <files...>.
 * EXPERT_OFF switches expert behaviours off, as in round-robin.ts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  CHARACTERS,
  FIGHTER_IDS,
  RULES,
  maxHealth,
  type CharacterId,
  type Fighter,
  type MatchMode,
} from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import {
  BALANCE_PROFILES,
  BotBrain,
  EXPERT_FLAGS,
  type BotLevel,
} from "../../apps/server/src/bot.ts";

const LOW = 0.3;
const HEALED = 0.45;
const CLEAR = 380;

type Ending = "won" | "charged" | "escapedDied" | "back" | "healed" | "other";
type Tally = Record<Ending, number> & {
  rounds: number;
  seconds: number;
  knockouts: number;
  koWithOrb: number;
  melee: Record<Ending, number>;
};
const blank = (): Record<Ending, number> => ({
  won: 0,
  charged: 0,
  escapedDied: 0,
  back: 0,
  healed: 0,
  other: 0,
});

if (process.argv[2] === "--sum") {
  const all = process.argv
    .slice(3)
    .map((f) => JSON.parse(readFileSync(f, "utf8")) as Tally);
  const sum = all.reduce((s, t) => {
    for (const k of Object.keys(t) as (keyof Tally)[]) {
      if (k === "melee")
        for (const e of Object.keys(t.melee) as Ending[])
          s.melee[e] += t.melee[e];
      else (s[k] as number) += t[k] as number;
    }
    return s;
  }, newTally());
  report(sum);
  process.exit(0);
}

function newTally(): Tally {
  return {
    ...blank(),
    rounds: 0,
    seconds: 0,
    knockouts: 0,
    koWithOrb: 0,
    melee: blank(),
  };
}

function report(t: Tally) {
  const ends = (Object.keys(blank()) as Ending[]).map((e) => [e, t[e]]);
  const n = ends.reduce((s, [, v]) => s + (v as number), 0);
  const m = Object.values(t.melee).reduce((s, v) => s + v, 0);
  const pct = (v: number, of: number) =>
    of ? ((100 * v) / of).toFixed(1) + "%" : "-";
  console.log(
    `rounds ${t.rounds}, average ${(t.seconds / t.rounds).toFixed(1)} s; ` +
      `knockouts with a healing orb on court ${pct(t.koWithOrb, t.knockouts)}`,
  );
  console.log(`low moments ${n} (brawlers ${m})`);
  for (const [e, v] of ends)
    console.log(
      `  ${String(e).padEnd(12)} ${pct(v as number, n).padStart(6)}   brawlers ${pct(t.melee[e as Ending], m).padStart(6)}`,
    );
}

const [mode, matches, level, out] = process.argv.slice(2) as [
  "duel" | "teams" | "ffa",
  string,
  BotLevel,
  string?,
];
if (!(level in BALANCE_PROFILES)) throw new Error(`unknown bot level ${level}`);
for (const flag of process.env.EXPERT_OFF?.split(",").filter(Boolean) ?? []) {
  if (!EXPERT_FLAGS.includes(flag as never))
    throw new Error(`unknown expert flag ${flag}`);
  BALANCE_PROFILES.expert.expert![flag as (typeof EXPERT_FLAGS)[number]] =
    false;
}
const [shard, shards] = (process.env.LH_SHARD ?? "0/1").split("/").map(Number);
const size = mode === "duel" ? 2 : 4;
let seed = +(process.env.LH_SEED ?? 777) + size * 7919;
const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

type Moment = {
  clearFor: number;
  escaped: boolean;
  dealt: number;
  melee: boolean;
};
const tally = newTally();
const end = (e: Ending, m: Moment) => {
  tally[e]++;
  if (m.melee) tally.melee[e]++;
};
for (let g = 0; g < +matches; g++) {
  const pool = [...FIGHTER_IDS];
  const picks: CharacterId[] = [];
  for (let i = 0; i < size; i++)
    picks.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  if (g % shards !== shard) continue;
  const arena = new Arena(`low-${mode}-${g}`, mode as MatchMode);
  arena.rotateArenas = true;
  picks.forEach((c, i) => {
    arena.add(`P${i}`, `P${i}`, c);
    arena.bots.set(`P${i}`, new BotBrain(`P${i}`, level, 3000 + g * 13 + i));
  });
  arena.start();
  arena.acknowledgeInstructions("P0");
  const moments = new Map<string, Moment>();
  // One moment a fighter until it is healed over HEALED or a round starts.
  const spent = new Set<string>();
  const dt = 1 / RULES.tick;
  let roundTime = 0;
  for (let t = 0; t < 30 * 60 * 12 && arena.phase !== "finished"; t++) {
    const before = arena.phase;
    const hp = new Map(arena.players.map((p) => [p.id, p.hp]));
    const dealt = new Map(arena.players.map((p) => [p.id, p.stats.dealt ?? 0]));
    arena.tick();
    if (before !== "playing") continue;
    roundTime += dt;
    const full = (p: Fighter) =>
      maxHealth(p.character, arena.mode, arena.players.length);
    for (const p of arena.players) {
      const m = moments.get(p.id);
      if ((p.hp <= 0 || p.out) && (hp.get(p.id) ?? 0) > 0) {
        tally.knockouts++;
        if (arena.orbs.some((o) => o.kind === "heal")) tally.koWithOrb++;
        if (m) {
          end(m.escaped ? "escapedDied" : "charged", m);
          moments.delete(p.id);
        }
        continue;
      }
      if (p.hp <= 0 || p.out) continue;
      const share = p.hp / full(p);
      if (!m) {
        if (share > HEALED) spent.delete(p.id);
        if (share < LOW && !spent.has(p.id))
          moments.set(p.id, {
            clearFor: 0,
            escaped: false,
            dealt: 0,
            melee:
              CHARACTERS[p.character].basic.kind === "melee" ||
              CHARACTERS[p.character].basic.kind === "cone",
          });
        continue;
      }
      if (share > HEALED) {
        end(m.escaped ? "back" : "healed", m);
        moments.delete(p.id);
        continue;
      }
      // Clear: out of each rival's sight or out of its reach.
      const rivals = arena.enemiesOf(p, true).filter((o) => o.hp > 0);
      const clear = rivals.every(
        (o) =>
          Math.hypot(o.x - p.x, o.y - p.y) >
            Math.max(CLEAR, arena.kit(o).basic.range + 60) ||
          !arena.lineClear(o, p),
      );
      m.clearFor = clear ? m.clearFor + dt : 0;
      if (m.clearFor >= 1) m.escaped = true;
      if (m.escaped && (p.stats.dealt ?? 0) > (dealt.get(p.id) ?? 0)) {
        end("back", m);
        moments.delete(p.id);
        spent.add(p.id);
      }
    }
    if (arena.phase !== "playing") {
      tally.rounds++;
      tally.seconds += roundTime;
      roundTime = 0;
      for (const [id, m] of moments) {
        const p = arena.players.find((q) => q.id === id)!;
        if (p.hp <= 0 || p.out) continue;
        const won = arena.roundWinnerTeam === arena.teamOf(p);
        end(won ? (m.escaped ? "back" : "won") : "other", m);
      }
      moments.clear();
      spent.clear();
    }
  }
}
if (out) writeFileSync(out, JSON.stringify(tally));
else report(tally);
