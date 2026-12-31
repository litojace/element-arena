/**
 * Do bots use the healing zones of their own side (owner, 27 Dec 2026: a
 * bot Sunbara opened its bath and walked out of it)? Plays bot matches with
 * a champion that casts one, on the courts players get, and follows each
 * zone from cast to end:
 *
 * - inside: of the zone's life, the share a hurt fighter (under HURT of its
 *   health) it was cast for spent inside it. "For" is whoever of the side
 *   stood nearest its middle when it opened;
 * - healed: health it gave, to its caster and to teammates;
 * - lost: health the fighter it was cast for lost meanwhile, and how often
 *   it was knocked out;
 * - crossings: times that fighter crossed the rim (a bot trembling at the
 *   edge crosses it often);
 * - turns: turns of more than 120° a second, and still: share of the time
 *   it hardly moved, both while inside.
 *
 *   npx tsx scripts/balance/healing-zones.ts <duel|teams|ffa> <matches> <easy|normal|hard|human|expert> [out.json]
 *
 * Line-ups come from a fixed seed (HZ_SEED, default 4100), so main and a
 * branch play the same ones; HZ_SHARD="i/n" plays every n-th match from i.
 * --sum <files…> adds shards up.
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  CHARACTERS,
  FIGHTER_IDS,
  RULES,
  fullHealthOf,
  type CharacterId,
  type Fighter,
  type MatchMode,
} from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import { BotBrain, type BotLevel } from "../../apps/server/src/bot.ts";

const HURT = 0.8;
/** Champions with a zone that heals their side, from the shared data. */
const HEALERS = FIGHTER_IDS.filter((id) =>
  CHARACTERS[id].skills.some((a) => a.kind === "zone" && a.heal),
);

/** One healing zone, cast to end. */
interface Cast {
  forSelf: boolean;
  /** Ticks it was live, with the fighter it was for hurt; of them inside. */
  hurt: number;
  inside: number;
  healedSelf: number;
  healedMates: number;
  lost: number;
  downed: boolean;
  crossings: number;
  turns: number;
  still: number;
}
interface Result {
  matches: number;
  wins: number;
  casts: Cast[];
}

/** A zone being followed: who it was cast for, and how they were last tick. */
interface Followed {
  cast: Cast;
  fighter: Fighter;
  wasIn: boolean;
  hp: number;
  heading?: number;
  x: number;
  y: number;
}

function playMatch(m: number, mode: MatchMode, level: BotLevel, seed: number) {
  let s = seed * 7919 + m * 104729;
  const random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const healer = HEALERS[m % HEALERS.length];
  const pool = FIGHTER_IDS.filter((id) => id !== healer);
  const picks: CharacterId[] = [healer];
  // Duels meet the rest of the roster in turn; the others draw line-ups.
  if (mode === "duel") picks.push(pool[m % pool.length]);
  else
    for (let i = 0; i < 3; i++)
      picks.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  const arena = new Arena(`zones-${seed}-${m}`, mode);
  arena.rotateArenas = true;
  picks.forEach((c, i) => {
    arena.add(`P${i}`, `P${i}`, c);
    arena.bots.set(`P${i}`, new BotBrain(`P${i}`, level, seed + m * 13 + i));
  });
  arena.start();
  arena.acknowledgeInstructions("P0");
  const casts: Cast[] = [];
  const live = new Map<number, Followed>();
  let seen = 0;
  for (let t = 0; t < 30 * 60 * 12 && arena.phase !== "finished"; t++) {
    arena.tick();
    for (const e of arena.events) {
      if (e.id <= seen) continue;
      seen = e.id;
      if (e.kind !== "heal" || !e.value) continue;
      for (const z of arena.zones) {
        const f = live.get(z.id);
        if (!f || z.ability.id !== e.abilityId) continue;
        const to = arena.players.find((p) => p.id === e.owner);
        if (!to || arena.teamOf(to) !== arena.teamOf(f.fighter)) continue;
        if (to.id === z.owner) f.cast.healedSelf += e.value;
        else f.cast.healedMates += e.value;
        break;
      }
    }
    for (const z of arena.zones) {
      if (z.ability.kind !== "zone" || !z.ability.heal) continue;
      const owner = arena.players.find((p) => p.id === z.owner)!;
      const off = (p: Fighter) => Math.hypot(p.x - z.x, p.y - z.y);
      const inIt = (p: Fighter) => off(p) < z.radius + RULES.radius;
      let f = live.get(z.id);
      if (!f) {
        const fighter = arena.players
          .filter((p) => p.hp > 0 && arena.teamOf(p) === arena.teamOf(owner))
          .sort((a, b) => off(a) - off(b))[0];
        if (!fighter) continue;
        const cast: Cast = {
          forSelf: fighter === owner,
          hurt: 0,
          inside: 0,
          healedSelf: 0,
          healedMates: 0,
          lost: 0,
          downed: false,
          crossings: 0,
          turns: 0,
          still: 0,
        };
        casts.push(cast);
        f = {
          cast,
          fighter,
          wasIn: inIt(fighter),
          hp: fighter.hp,
          x: fighter.x,
          y: fighter.y,
        };
        live.set(z.id, f);
      }
      const { cast, fighter: p } = f;
      if (cast.downed) continue;
      // A knockout ends the round in the same tick: look before the phase.
      if (p.hp <= 0) {
        cast.lost += f.hp;
        cast.downed = true;
        continue;
      }
      if (arena.phase !== "playing") continue;
      cast.lost += Math.max(0, f.hp - p.hp);
      f.hp = p.hp;
      const now = inIt(p);
      if (now !== f.wasIn) cast.crossings++;
      f.wasIn = now;
      if (p.hp < HURT * fullHealthOf(p, mode, arena.players.length)) {
        cast.hurt++;
        if (now) cast.inside++;
      }
      if (now) {
        const step = Math.hypot(p.x - f.x, p.y - f.y);
        if (step < 1) cast.still++;
        else {
          const heading = Math.atan2(p.y - f.y, p.x - f.x);
          if (
            f.heading !== undefined &&
            Math.cos(heading - f.heading) < Math.cos((120 * Math.PI) / 180)
          )
            cast.turns++;
          f.heading = heading;
        }
      }
      f.x = p.x;
      f.y = p.y;
    }
  }
  const me = arena.players[0];
  const won =
    arena.phase === "finished" &&
    (mode === "teams"
      ? arena.winnerTeam === arena.teamOf(me)
      : arena.winner === me.id);
  return { won, casts };
}

function report(r: Result) {
  const sum = (list: Cast[], of: (c: Cast) => number) =>
    list.reduce((n, c) => n + of(c), 0);
  console.log(
    `${r.matches} matches, the healer's side won ${((100 * r.wins) / r.matches).toFixed(1)}%, ${(r.casts.length / r.matches).toFixed(2)} casts a match`,
  );
  for (const [name, list] of [
    ["for itself", r.casts.filter((c) => c.forSelf)],
    ["for a teammate", r.casts.filter((c) => !c.forSelf)],
  ] as const) {
    if (!list.length) continue;
    const n = list.length,
      inside = sum(list, (c) => c.inside);
    console.log(
      `  ${name} (${n}): hurt, inside ${(
        (100 * inside) /
        Math.max(
          1,
          sum(list, (c) => c.hurt),
        )
      ).toFixed(1)}%` +
        `  healed ${(sum(list, (c) => c.healedSelf + c.healedMates) / n).toFixed(1)} HP a cast (caster ${(sum(list, (c) => c.healedSelf) / n).toFixed(1)}, mates ${(sum(list, (c) => c.healedMates) / n).toFixed(1)})` +
        `  lost ${(sum(list, (c) => c.lost) / n).toFixed(1)}  knocked out ${((100 * sum(list, (c) => +c.downed)) / n).toFixed(1)}%` +
        `  crossings ${(sum(list, (c) => c.crossings) / n).toFixed(2)}` +
        `  turns ${((RULES.tick * sum(list, (c) => c.turns)) / Math.max(1, inside)).toFixed(2)}/s  still ${((100 * sum(list, (c) => c.still)) / Math.max(1, inside)).toFixed(0)}%`,
    );
  }
}

const args = process.argv.slice(2);
if (args[0] === "--sum") {
  const all: Result = { matches: 0, wins: 0, casts: [] };
  for (const file of args.slice(1)) {
    const r = JSON.parse(readFileSync(file, "utf8")) as Result;
    all.matches += r.matches;
    all.wins += r.wins;
    all.casts.push(...r.casts);
  }
  report(all);
} else {
  const [mode, matches, level, out] = args;
  if (!["duel", "teams", "ffa"].includes(mode) || !+matches || !level)
    throw new Error(
      "usage: healing-zones.ts <duel|teams|ffa> <matches> <level> [out.json] | --sum <files…>",
    );
  const seed = +(process.env.HZ_SEED ?? 4100);
  const [shard, shards] = (process.env.HZ_SHARD ?? "0/1")
    .split("/")
    .map(Number);
  const r: Result = { matches: 0, wins: 0, casts: [] };
  for (let m = shard; m < +matches; m += shards) {
    const { won, casts } = playMatch(
      m,
      mode as MatchMode,
      level as BotLevel,
      seed,
    );
    r.matches++;
    if (won) r.wins++;
    r.casts.push(...casts);
  }
  if (out) writeFileSync(out, JSON.stringify(r));
  report(r);
}
