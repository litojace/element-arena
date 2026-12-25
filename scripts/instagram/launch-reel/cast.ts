/**
 * Casting (README.md here): plays each shot's line-ups (fights.ts) with many
 * seeds, no drawing, and looks through every fight for the best stretch of
 * the shot's length: an ultimate that lands near its middle, every fighter
 * whole inside the near-square picture from first frame to last, nobody
 * twitching. The best is dumped as snapshots for the recorder to replay.
 *
 *   npx tsx scripts/instagram/launch-reel/cast.ts <shot> [seeds=20] [first=1] [line-up]
 *
 * Writes OUT/dumps/<shot>[-n].json (snapshots, WARM frames of run-up first),
 * -spots.json and -pick.json, the best TOP of them, and prints the table.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import {
  CHARACTERS,
  ULT_SLOT,
  packSnapshot,
} from "../../../packages/shared/src/index";
import {
  SEATS,
  buildBattle,
  spots,
  type Battle,
  type Spot,
} from "../../app-store/preview/battle-sim";
import { flipsPerSecond } from "../../app-store/preview/measure";
import { WARM } from "./cast-window";
import { LINE_UPS } from "./fights";
import { CROP, FPS, FRAMING, OUT, ROOM, type FightName } from "./plan";
import { secondsOf } from "./timing";

const PLAY_SECONDS = 45;
const SERIAL = 100_000;
const TOP = Number(process.env.TOP) || 3;
const MAX_TURNS = 2.5;
/** Seconds into the shot the ultimate may be cast: the hook's at once. */
const castAt = (name: FightName) =>
  name === "hook" ? { from: 0.5, to: 1.1 } : { from: 1.0, to: 2.4 };
/** How long after its cast its hits count (s). */
const LANDS_IN = 2.6;

/** Frames between a raid's asked-for ultimates. */
const CUE_EVERY = 7 * FPS;

type Ult = { frame: number; by: string; name: string };
type Hit = {
  frame: number;
  value: number;
  source?: string;
  target?: string;
  ability?: string;
};
type Fight = {
  snaps: unknown[];
  where: Spot[][];
  ults: Ult[];
  hits: Hit[];
  /** Frames of play (another phase, a break's words, ends it). */
  playing: number;
};
export type Pick = {
  score: number;
  seed: number;
  start: number;
  battle: Battle;
  ults: {
    at: number;
    by: string;
    name: string;
    damage: number;
    targets: string[];
  }[];
  knockouts: { at: number; who: string }[];
  extent: [number, number];
  turns: number;
};

const ultOf = (champion: string) =>
  (CHARACTERS as any)[champion].skills[ULT_SLOT] as {
    id: string;
    name: string;
  };

function play(b: Battle, seed: number): Fight {
  const { arena, tick } = buildBattle(b, seed, SERIAL);
  const champion = new Map(b.fighters.map(([, c], i) => [SEATS[i], c]));
  const fight: Fight = { snaps: [], where: [], ults: [], hits: [], playing: 0 };
  let seen = SERIAL;
  for (let f = 0; f < PLAY_SECONDS * FPS; f++) {
    // A raid's bots save their ultimates for an opening that may not come:
    // each seat in turn is asked for its own (battle-sim.ts, tick).
    const cued = b.kind === "raid" && f % CUE_EVERY === CUE_EVERY - 1;
    const turn = Math.floor(f / CUE_EVERY) % b.fighters.length;
    tick(cued ? [{ seat: SEATS[turn], slot: ULT_SLOT }] : []);
    if (arena.phase !== "playing") break;
    fight.snaps.push(
      JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))),
    );
    fight.where.push(spots(arena));
    fight.playing = f + 1;
    for (const e of arena.events) {
      if (e.id <= seen) continue;
      seen = e.id;
      const by = champion.get(e.owner);
      if (e.kind === "cast" && by && e.abilityId === ultOf(by).id)
        fight.ults.push({ frame: f, by: e.owner, name: ultOf(by).name });
      if (e.kind === "hit" && e.value > 0)
        fight.hits.push({
          frame: f,
          value: e.value,
          source: e.source,
          target: e.target,
          ability: e.abilityId,
        });
    }
  }
  return fight;
}

/** The widest the living ever spread over a stretch: per frame, and all of it. */
function spread(where: Spot[][]) {
  let w = 0,
    h = 0;
  const all = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const frame of where) {
    const on = frame.filter((s) => s.alive);
    const xs = on.map((s) => s.x),
      ys = on.map((s) => s.y);
    w = Math.max(w, Math.max(...xs) - Math.min(...xs));
    h = Math.max(h, Math.max(...ys) - Math.min(...ys));
    all.x0 = Math.min(all.x0, ...xs);
    all.x1 = Math.max(all.x1, ...xs);
    all.y0 = Math.min(all.y0, ...ys);
    all.y1 = Math.max(all.y1, ...ys);
  }
  return { w, h, allW: all.x1 - all.x0, allH: all.y1 - all.y0 };
}

/** Why stretches were dropped, counted, to see what a line-up lacks. */
const dropped: Record<string, number> = {};
const drop = (why: string) => {
  dropped[why] = (dropped[why] ?? 0) + 1;
  return null;
};

/** Scores the stretch starting at `start`, or null when it can't be used. */
function judge(
  name: FightName,
  b: Battle,
  seed: number,
  f: Fight,
  start: number,
): Pick | null {
  const length = Math.round(secondsOf(name) * FPS);
  const end = start + length;
  if (start < WARM || end >= f.playing)
    return drop("too near the fight's ends");
  const inShot = f.ults.filter((u) => u.frame >= start - 20 && u.frame < end);
  const lead = inShot[0];
  if (!lead) return drop("no ultimate");
  const at = (lead.frame - start) / FPS;
  if (at < castAt(name).from || at > castAt(name).to)
    return drop("another ultimate before");
  const where = f.where.slice(start, end);
  const { widest } = FRAMING[name];
  const fits = {
    w: (widest * CROP.width) / CROP.height - 2 * ROOM.side,
    h: widest - ROOM.top - ROOM.bottom,
  };
  const s = spread(where);
  if (s.w > fits.w || s.h > fits.h) return drop("too wide");
  const heroes = b.fighters.length;
  const standing = where[0].filter((p) => p.alive && !p.boss).length;
  if (b.kind === "pvp" && standing < Math.min(heroes, 3))
    return drop("too few standing");
  // The game follows "me": down, its screen turns to watching.
  if (!where.every((frame) => frame.find((p) => p.id === "me")?.alive))
    return drop("the followed fighter fell");
  const ults = inShot.map((u) => {
    const id = ultOf(b.fighters[SEATS.indexOf(u.by)][1]).id;
    const landed = f.hits.filter(
      (h) =>
        h.source === u.by &&
        h.ability === id &&
        h.frame >= u.frame &&
        h.frame < Math.min(end - 12, u.frame + LANDS_IN * FPS),
    );
    return {
      at: +((u.frame - start) / FPS).toFixed(2),
      by: b.fighters[SEATS.indexOf(u.by)].join(" "),
      name: u.name,
      damage: landed.reduce((n, h) => n + h.value, 0),
      targets: [...new Set(landed.map((h) => h.target ?? "?"))],
    };
  });
  if (!ults[0].damage) return drop("the ultimate missed");
  const hitsAt = Array.from(
    { length },
    (_, k) =>
      new Set(
        f.hits.filter((h) => h.frame === start + k).map((h) => h.target ?? ""),
      ),
  );
  const turns = flipsPerSecond(where, [[0, length]], hitsAt).worst;
  if (turns > MAX_TURNS) return drop("turning back and forth");
  const knockouts = where.flatMap((frame, k) =>
    k === 0
      ? []
      : frame
          .filter(
            (p) => !p.alive && where[k - 1].find((q) => q.id === p.id)?.alive,
          )
          .map((p) => ({ at: +(k / FPS).toFixed(2), who: p.id })),
  );
  // One clear moment: the lead ultimate's damage and how many it hits,
  // less for other ultimates talking over it, a wandering or wide camera
  // and turning back and forth; a knockout by it is the best ending.
  const score =
    2 * ults[0].damage +
    20 * ults[0].targets.length -
    15 * Math.max(0, ults.length - 1) +
    25 * Math.min(1, knockouts.length) -
    0.06 * (s.allW + s.allH) -
    12 * turns;
  return {
    score: +score.toFixed(1),
    seed,
    start,
    battle: b,
    ults,
    knockouts,
    extent: [s.w, s.h],
    turns: +turns.toFixed(1),
  };
}

const name = process.argv[2] as FightName;
const lineUps = LINE_UPS[name];
if (!lineUps) throw new Error(`cast: no line-ups for "${name}" (fights.ts)`);
const seeds = Number(process.argv[3]) || 20;
const first = Number(process.argv[4]) || 1;
const only = process.argv[5];
// SHARD=k/n: every n-th line-up, so cores share a search; its dumps are
// tagged -s<k>. BUDGET: seconds after which it stops and keeps its best.
const [shard, shards] = (process.env.SHARD ?? "1/1").split("/").map(Number);
const tag = process.env.TAG ?? (shards > 1 ? `-s${shard}` : "");
const until = Date.now() + 1000 * (Number(process.env.BUDGET) || 50);
const best: { pick: Pick; snaps: unknown[]; where: Spot[][] }[] = [];
let tried = 0;
for (let seed = first; seed < first + seeds; seed++)
  for (const [n, b] of lineUps.entries()) {
    if (only !== undefined && Number(only) !== n) continue;
    if (n % shards !== shard - 1 || Date.now() > until) continue;
    const f = play(b, seed);
    tried++;
    let top: Pick | null = null;
    for (const u of f.ults)
      for (
        let back = castAt(name).from * FPS;
        back <= castAt(name).to * FPS;
        back += 6
      ) {
        const p = judge(name, b, seed, f, Math.round(u.frame - back));
        if (p && (!top || p.score > top.score)) top = p;
      }
    if (!top) continue;
    const length = Math.round(secondsOf(name) * FPS);
    const cut = <T>(a: T[]) =>
      a.slice(top!.start - WARM, top!.start + length + 15);
    best.push({ pick: top, snaps: cut(f.snaps), where: cut(f.where) });
    best.sort((a, z) => z.pick.score - a.pick.score);
    best.length = Math.min(best.length, TOP);
  }
mkdirSync(`${OUT}/dumps`, { recursive: true });
console.log(
  `${name}${tag}: ${tried} fights, best ${best.length}; stretches dropped: ${JSON.stringify(dropped)}`,
);
for (const [k, { pick, snaps, where }] of best.entries()) {
  const base = `${OUT}/dumps/${name}${tag}-${k + 1}`;
  writeFileSync(`${base}.json`, JSON.stringify(snaps));
  writeFileSync(`${base}-spots.json`, JSON.stringify(where));
  writeFileSync(`${base}-pick.json`, JSON.stringify(pick, null, 2));
  console.log(
    `${base}: ${pick.score} ${pick.battle.arena ?? pick.battle.boss ?? `floor ${pick.battle.floor}`} seed ${pick.seed} ${pick.battle.fighters.map((x) => x[1])} ` +
      `ults ${pick.ults.map((u) => `${u.at}s ${u.name} (${u.by}) ${u.damage} on ${u.targets}`).join("; ")} ` +
      `KO ${pick.knockouts.map((k) => `${k.at}s ${k.who}`)} spread ${pick.extent} turns ${pick.turns}`,
  );
}
