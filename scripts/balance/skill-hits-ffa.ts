/**
 * Per-skill hit rates in free-for-all (or duels) with bots: for each
 * champion's basic and skills, casts, share of casts that landed at least
 * once, hits and damage, plus win rate. Same line-ups as ffa-worker.ts
 * (FFA_SEED, default 4242) so runs compare.
 *
 *   npx tsx scripts/balance/skill-hits-ffa.ts <shard> <shards> <matches> <expert|hard> <out.json> [players] [mode]
 *   npx tsx scripts/balance/skill-hits-ffa.ts --report <out...> [--only a,b]
 *
 * EXPERT_OFF=lookAhead turns the expert's look-ahead off, as in ffa-worker.ts.
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  CHARACTERS,
  FIGHTER_IDS,
  type Ability,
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
import { LOOK_TUNING } from "../../apps/server/src/bot-lookahead.ts";
// SHOT_REACTION=0.2: the look-ahead doesn't see rivals' shots younger than that.
LOOK_TUNING.shotReaction = +(process.env.SHOT_REACTION ?? 0);

type Count = { casts: number; landed: number; hits: number; damage: number };
type Out = {
  usage: Record<string, Record<string, Count>>;
  games: Record<string, [number, number]>;
};
const blank = (): Count => ({ casts: 0, landed: 0, hits: 0, damage: 0 });

if (process.argv[2] === "--report") {
  const argv = process.argv.slice(3);
  const oi = argv.indexOf("--only");
  const only = oi >= 0 ? argv[oi + 1].split(",") : null;
  const files = argv.filter(
    (a, i) => a !== "--only" && argv[i - 1] !== "--only",
  );
  const all: Out = { usage: {}, games: {} };
  for (const f of files) {
    const o = JSON.parse(readFileSync(f, "utf8")) as Out;
    for (const [c, s] of Object.entries(o.usage))
      for (const [id, n] of Object.entries(s)) {
        const t = ((all.usage[c] ??= {})[id] ??= blank());
        for (const k of ["casts", "landed", "hits", "damage"] as const)
          t[k] += n[k];
      }
    for (const [c, [w, g]] of Object.entries(o.games)) {
      const t = (all.games[c] ??= [0, 0]);
      t[0] += w;
      t[1] += g;
    }
  }
  const pct = (x: number) => `${(x * 100).toFixed(0)}%`.padStart(5);
  for (const id of FIGHTER_IDS) {
    if (only && !only.includes(id)) continue;
    const u = all.usage[id];
    const [w, g] = all.games[id] ?? [0, 0];
    if (!u || !g) continue;
    const p = w / g,
      se = Math.sqrt((p * (1 - p)) / g);
    const ch = CHARACTERS[id as CharacterId];
    console.log(
      `\n${ch.name}  win ${(p * 100).toFixed(1)}% ±${(se * 100).toFixed(1)} of ${g}`,
    );
    console.log(
      "  skill                 casts/g  landed  hits/cast dmg/cast  dmg/g",
    );
    // Plus ids the kit doesn't list (a turret's shots: haunted-lantern-shot).
    const rows = [ch.basic, ...ch.skills].map((a) => [a.id, a.name]);
    for (const k of Object.keys(u))
      if (!rows.some(([id]) => id === k)) rows.push([k, k]);
    for (const [aid, name] of rows) {
      const n = u[aid] ?? blank();
      const a = { name };
      console.log(
        `  ${a.name.padEnd(20)} ${(n.casts / g).toFixed(1).padStart(7)}  ${pct(n.landed / Math.max(1, n.casts))}  ${(n.hits / Math.max(1, n.casts)).toFixed(2).padStart(9)} ${(n.damage / Math.max(1, n.casts)).toFixed(1).padStart(8)} ${(n.damage / g).toFixed(0).padStart(6)}`,
      );
    }
  }
  process.exit(0);
}

const [shard, shards, matches, difficulty, out, players, mode] =
  process.argv.slice(2);
const size = +(players ?? 4);
const matchMode = (mode ?? "ffa") as MatchMode;
for (const flag of process.env.EXPERT_OFF?.split(",").filter(Boolean) ?? []) {
  if (!EXPERT_FLAGS.includes(flag as never))
    throw new Error(`unknown expert flag ${flag}`);
  BALANCE_PROFILES.expert.expert![flag as (typeof EXPERT_FLAGS)[number]] =
    false;
}
// KIT_OVERRIDE (JSON): try kit changes without editing the rules, e.g.
// {"pyranda.chestnut-mortar":{"tickDelay":0.45}} ("<champion>.<ability id>").
for (const [key, change] of Object.entries(
  JSON.parse(process.env.KIT_OVERRIDE ?? "{}") as Record<string, object>,
)) {
  const [c, aid] = key.split(".");
  const ch = CHARACTERS[c as CharacterId];
  const a = [ch.basic, ...ch.skills].find((x) => x.id === aid);
  if (!a) throw new Error(`no ability ${key}`);
  Object.assign(a, change);
}
const o: Out = { usage: {}, games: {} };
const count = (p: Fighter, id: string) =>
  ((o.usage[p.character] ??= {})[id] ??= blank());
// Only the real matches count: the look-ahead's copies (cloneArena) copy
// fields, so a WeakSet of real arenas keeps them out.
const real = new WeakSet<object>();
const current = new Map<string, { landed: boolean }>();
const proto = Arena.prototype as unknown as {
  cast(p: Fighter, a: Ability, ex?: boolean): void;
  damage(t: Fighter, amount: number, owner: string, a?: Ability): void;
};
const cast = proto.cast;
proto.cast = function (this: Arena, p: Fighter, a: Ability, ex?: boolean) {
  if (
    real.has(this) &&
    CHARACTERS[p.character] &&
    p.hp > 0 &&
    !p.out &&
    this.phase === "playing"
  ) {
    count(p, a.id).casts++;
    current.set(`${p.id}:${a.id}`, { landed: false });
  }
  return cast.call(this, p, a, ex);
};
const damage = proto.damage;
proto.damage = function (
  this: Arena,
  t: Fighter,
  amount: number,
  owner: string,
  a?: Ability,
) {
  const before = t.hp;
  const lastId = this.events[this.events.length - 1]?.id ?? -1;
  const result = damage.call(this, t, amount, owner, a);
  if (!real.has(this)) return result;
  const made = this.events.some(
    (e) => e.id > lastId && e.kind === "hit" && e.target === t.id && !e.miss,
  );
  const source = this.players.find((q) => q.id === owner);
  if (a && source && source !== t && this.phase === "playing" && made) {
    const n = count(source, a.id);
    n.hits++;
    n.damage += before - t.hp;
    const c = current.get(`${source.id}:${a.id}`);
    if (c && !c.landed) {
      c.landed = true;
      n.landed++;
    }
  }
  return result;
};

let seed =
  +(process.env.FFA_SEED ?? 4242) +
  (difficulty === "hard" ? 0 : 1_000_003) +
  size * 7919;
const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const only = process.env.RR_ONLY?.split(",");
for (let m = 0; m < +matches; m++) {
  const pool = [...FIGHTER_IDS];
  const picks: CharacterId[] = [];
  for (let i = 0; i < size; i++)
    picks.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  if (only && !picks.some((id) => only.includes(id))) continue;
  if (m % +shards !== +shard) continue;
  const arena = new Arena(`ffa-${m}`, matchMode);
  real.add(arena);
  // RR_COURTS=1: a random court and the round's spawn zones, as real rooms play.
  if (process.env.RR_COURTS === "1") arena.rotateArenas = true;
  picks.forEach((c, i) => {
    arena.add(`P${i}`, `P${i}`, c);
    arena.bots.set(
      `P${i}`,
      new BotBrain(`P${i}`, difficulty as BotLevel, 1000 + m * 13 + i),
    );
  });
  arena.start();
  arena.acknowledgeInstructions("P0");
  current.clear();
  for (let t = 0; t < 30 * 60 * 12 && arena.phase !== "finished"; t++)
    arena.tick();
  if (arena.phase !== "finished") continue;
  arena.players.forEach((p) => {
    const g = (o.games[p.character] ??= [0, 0]);
    g[1]++;
    if (arena.winnerTeam !== null && arena.teamOf(p) === arena.winnerTeam)
      g[0]++;
  });
}
writeFileSync(out, JSON.stringify(o));
