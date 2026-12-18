/**
 * Casting for the previews' fights (README.md here). Each fight of
 * fights.ts is played with many bot seeds in Node, with no drawing. Each is
 * scored on the parts the edit uses (cuts.json): damage on screen, the cued
 * ultimates landing on screen, and fighters near the one the camera
 * follows.
 *
 * The best seed is played once more and every tick's snapshot is dumped to
 * app-preview/dumps/<fight>.json. The recorder replays those snapshots
 * (battles.ts) rather than simulating again: the simulation's floating
 * point differs between Node and Chromium, and between Chromium's JIT
 * tiers, so a seed simulated twice can drift into another fight after a
 * hundred ticks. A replay films exactly the fight that was cast.
 *
 *   npx tsx scripts/app-store/preview/cast.ts [seeds=60] [fight,fight]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { packSnapshot } from "../../../packages/shared/src/index";
import { buildBattle, spots, type Spot, type TickDamage } from "./battle-sim";
import { OUT } from "./devices";
import { FIGHTS, WARM } from "./fights";
import { flipsPerSecond } from "./measure";

const FPS = 30;
const here = (f: string) => new URL(`./${f}`, import.meta.url);
const CUTS: { shot: string; from: number; seconds: number }[] = JSON.parse(
  readFileSync(here("cuts.json"), "utf8"),
).cuts;
/** Event ids well above any the harness's client has seen. */
const SERIAL = 100_000;

/**
 * About what the phone's follow camera shows round the fighter it follows,
 * in world units (half width, half height). A raid's camera shows the
 * whole arena.
 */
const VIEW = {
  pvp: [560, 300],
  raid: [Infinity, Infinity],
  spire: [Infinity, Infinity],
} as const;
/** Score lost per turn back a second (a seed with fewer turns wins). */
const FLIP_COST = 20;
/** How long after a cued ultimate its damage counts as its landing (s). */
const ULT_LAND = 1.5;

type Score = {
  seed: number;
  score: number;
  damage: number;
  ultDamage: number;
  crowd: number;
  /** Turns back a second, the mean over the bots' fighters (measure.ts). */
  flips: number;
};

/**
 * Plays one seed; `dump` collects every tick's snapshot as the client gets
 * it, and `where` every fighter's spot (for the director, director.ts).
 */
function play(
  name: string,
  seed: number,
  dump?: unknown[],
  where?: Spot[][],
): Score {
  const f = FIGHTS[name];
  const { arena, tick } = buildBattle(f.battle, seed, SERIAL);
  const [hw, hh] = VIEW[f.battle.kind];
  const windows = CUTS.filter((c) => c.shot === name).map((c) => [
    Math.round(c.from * FPS),
    Math.round((c.from + c.seconds) * FPS),
  ]);
  const ultFrames = f.ults.map(([s]) => Math.round(s * FPS));
  let damage = 0,
    ultDamage = 0,
    crowd = 0,
    frames = 0;
  // Every fighter's spot each tick: for the turns (flipsPerSecond) and,
  // on the dumped seed, for the director.
  const track: Spot[][] = where ?? [];
  const snap = () => {
    dump?.push(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
    track.push(spots(arena));
  };
  for (let w = 0; w < WARM; w++) {
    tick([]);
    snap();
  }
  for (let frame = 0; frame < f.seconds * FPS; frame++) {
    const ults = f.ults
      .filter(([s]) => Math.round(s * FPS) === frame)
      .map(([, seat]) => seat);
    const hit: TickDamage = tick(ults);
    snap();
    if (!windows.some(([a, b]) => frame >= a && frame < b)) continue;
    frames++;
    const me = arena.players.find((p: any) => p.id === "me");
    const seen = (p: any) =>
      Math.abs(p.x - me.x) <= hw && Math.abs(p.y - me.y) <= hh;
    const landing = ultFrames.some(
      (u) => frame >= u && frame < u + ULT_LAND * FPS,
    );
    for (const p of arena.players) {
      if (!seen(p)) continue;
      const d = hit.get(p.id) ?? 0;
      damage += d;
      if (landing) ultDamage += d;
      if (p !== me) crowd++;
    }
  }
  crowd /= Math.max(1, frames);
  const flips = flipsPerSecond(track.slice(WARM), windows);
  return {
    seed,
    // Damage on screen a second, the cued ultimates' landing twice over,
    // company for the fighter the camera follows, less the turns back
    // (jerky on film, steady-brain.ts).
    score:
      (damage + 2 * ultDamage) / (frames / FPS) +
      25 * crowd -
      FLIP_COST * flips,
    damage: Math.round(damage),
    ultDamage: Math.round(ultDamage),
    crowd: Math.round(crowd * 100) / 100,
    flips: Math.round(flips * 10) / 10,
  };
}

const seeds = Number(process.argv[2]) || 60;
const only = process.argv[3]?.split(",");
const picksFile = here("cast-picks.json");
const picks = JSON.parse(readFileSync(picksFile, "utf8"));
mkdirSync(`${OUT}/dumps`, { recursive: true });
for (const name of Object.keys(FIGHTS)) {
  if (only && !only.includes(name)) continue;
  const scores = Array.from({ length: seeds }, (_, i) => play(name, i + 1));
  scores.sort((a, b) => b.score - a.score);
  console.log(`\n${name}: best of ${seeds}`);
  for (const s of scores.slice(0, 5))
    console.log(
      `  seed ${s.seed}: ${s.score.toFixed(1)} (damage ${s.damage}, ult ${s.ultDamage}, crowd ${s.crowd}, turns ${s.flips}/s)`,
    );
  // The winner played again, dumped: the dump's own score is what is filmed.
  const snaps: unknown[] = [];
  const where: Spot[][] = [];
  const filmed = play(name, scores[0].seed, snaps, where);
  if (filmed.score !== scores[0].score)
    console.log(
      `  note: seed ${filmed.seed} replayed scores ${filmed.score.toFixed(1)}`,
    );
  writeFileSync(`${OUT}/dumps/${name}.json`, JSON.stringify(snaps));
  writeFileSync(`${OUT}/dumps/${name}-spots.json`, JSON.stringify(where));
  console.log(
    `  dumped ${snaps.length} snapshots -> ${OUT}/dumps/${name}.json`,
  );
  picks.picks[name] = filmed.seed;
  picks.scores[name] = filmed;
}
writeFileSync(picksFile, JSON.stringify(picks, null, 2) + "\n");
