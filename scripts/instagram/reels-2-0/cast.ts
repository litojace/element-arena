/**
 * Casts the 2.0 Reels' fights (README.md here): each scene of scenes.ts
 * is played in Node with many bot seeds, with no drawing, and scored on what
 * an upright picture shows. The best is played again and every tick's
 * snapshot dumped to <OUT>/dumps/, which the recorder replays.
 *
 *   npx tsx scripts/instagram/reels-2-0/cast.ts [seeds=60] [scene,scene]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { packSnapshot } from "../../../packages/shared/src/index";
import {
  buildBattle,
  spots,
  type Spot,
} from "../../app-store/preview/battle-sim";
import { FPS } from "../../app-store/preview/film";
import { SCENES } from "./scenes";
import { OUT, REEL } from "./plan";

/** Event ids well above any the harness's client has seen. */
const SERIAL = 100_000;
/** World units an upright picture shows across at its widest framing. */
const WIDE = (900 * REEL.width) / REEL.height;
/** Score lost for each world unit the fighters spread past that, a frame. */
const SPREAD_COST = 0.2;
/** Score lost when the scene's own hit doesn't land in its time. */
const MISSED = 10_000;

/**
 * A fighter this close below another holds its name plate over the other's
 * face (world units, feet to feet), and what a whole shot of that costs.
 */
const PLATE = { side: 55, from: 20, to: 85, cost: 150 };
const platesOnFaces = (now: Spot[]) =>
  now.some((a) =>
    now.some(
      (b) =>
        Math.abs(a.x - b.x) < PLATE.side &&
        a.y - b.y > PLATE.from &&
        a.y - b.y < PLATE.to,
    ),
  );

type Take = {
  seed: number;
  score: number;
  damage: number;
  spread: number;
  /** Seconds in that the scene's own hit lands; null: not in its time. */
  lands: number | null;
  /** Share of the shot with a name plate on a face. */
  plates: number;
};

function play(name: string, seed: number, dump?: unknown[], where?: Spot[][]) {
  const scene = SCENES[name];
  const { arena, tick } = buildBattle(scene.battle, seed, SERIAL);
  const frames = Math.round(scene.seconds * FPS);
  let damage = 0,
    spread = 0,
    plates = 0,
    lands: number | null = null;
  for (let f = -scene.warm; f < frames; f++) {
    const seen = arena.serial;
    const hits = tick(
      scene.cues
        .filter(([s]) => Math.round(s * FPS) === f)
        .map(([, seat, slot]) => ({ seat, slot })),
    );
    const now = spots(arena);
    dump?.push(JSON.parse(JSON.stringify(packSnapshot(arena.snapshot()))));
    where?.push(now);
    if (f < 0) continue;
    for (const d of hits.values()) damage += d;
    const { ability, from, to } = scene.lands;
    const s = f / FPS;
    const landed = arena.events.some(
      (e: any) => e.id > seen && e.kind === "hit" && e.abilityId === ability,
    );
    if (landed && s >= from && s <= to) lands ??= +s.toFixed(2);
    if (platesOnFaces(now)) plates++;
    const xs = now.filter((s) => s.alive).map((s) => s.x);
    spread += Math.max(0, Math.max(...xs) - Math.min(...xs) - WIDE * 0.7);
  }
  const take: Take = {
    seed,
    score:
      damage / scene.seconds -
      (SPREAD_COST * spread + PLATE.cost * plates) / frames -
      (lands === null ? MISSED : 0),
    damage: Math.round(damage),
    spread: Math.round(spread / frames),
    lands,
    plates: +(plates / frames).toFixed(2),
  };
  return take;
}

const seeds = Number(process.argv[2]) || 60;
const only = process.argv[3]?.split(",") ?? Object.keys(SCENES);
mkdirSync(`${OUT}/dumps`, { recursive: true });
for (const name of only) {
  if (!SCENES[name])
    throw new Error(
      `no scene "${name}": one of ${Object.keys(SCENES).join(", ")}`,
    );
  const takes = Array.from({ length: seeds }, (_, i) => play(name, i + 1));
  takes.sort((a, b) => b.score - a.score);
  if (takes[0].lands === null)
    throw new Error(
      `${name}: ${SCENES[name].lands.ability} never lands in its time in ${seeds} fights`,
    );
  const snaps: unknown[] = [],
    where: Spot[][] = [];
  const kept = play(name, takes[0].seed, snaps, where);
  writeFileSync(`${OUT}/dumps/${name}.json`, JSON.stringify(snaps));
  writeFileSync(
    `${OUT}/dumps/${name}-pick.json`,
    JSON.stringify({ battle: SCENES[name].battle, take: kept }),
  );
  writeFileSync(`${OUT}/dumps/${name}-spots.json`, JSON.stringify(where));
  console.log(
    `${name}: kept ${JSON.stringify(kept)}, of ${JSON.stringify(takes.slice(0, 4))}`,
  );
}
