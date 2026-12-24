// Mountain Charge: Cragmuff plows a furrow down the lane, throwing stone and
// dust aside; a pillar stops it, all is still for a beat, then the court
// bursts up round the crash.
import { CRAGMUFF_FEET } from "../../boss-cragmuff";
import { fracture, type Fracture } from "../kit/court";
import type { Point } from "../kit/plain";
import { AFTERMATH, leftOf, clearsAt } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { hash, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import { drawBreastplate } from "./armor";
import { type Breast, breastOf } from "./body";
import {
  breakLight,
  drawBillow,
  drawBroken,
  drawHeaved,
  drawStones,
  slabOf,
  type Heaved,
} from "./rock";

/** It is stopped by now, whatever stopped it (s). */
const LONGEST = 1.45;
/** Between the crash and what it throws up: the held beat (s). */
const BEAT = 0.07;
/** The longest its core stays open (s). */
const OPEN = 5;
export const CHARGE_LIFE = LONGEST + BEAT + Math.max(AFTERMATH, OPEN);
interface Step extends Point {
  at: number;
}
interface Run {
  trail: Step[];
  stop: Step;
  crashed: boolean;
  /** Where and when its armor broke open. */
  opened: Breast & { at: number };
  floor: Fracture;
  rock: Heaved[];
  stones: Throw[];
}

/** Follows the boss until it stops, and notes what stopped it. */
function follow(stage: Stage, { age, kept }: Landing<Run>) {
  const trail = (kept.trail ??= []),
    { boss, state } = stage;
  if (kept.stop) return;
  const last = trail[trail.length - 1],
    here = { x: boss.x, y: boss.y + CRAGMUFF_FEET * 0.6, at: age };
  if (!last || Math.hypot(here.x - last.x, here.y - last.y) > 16)
    trail.push(here);
  else if (age > 0.2 && age - last.at > 0.12) kept.stop = here;
  if (age >= LONGEST) kept.stop ??= here;
  if (kept.stop)
    kept.crashed = state.raid!.pillars.some(
      (p) => p.broken && Math.hypot(p.x - boss.x, p.y - boss.y) < 150,
    );
}

/** The furrow: a trench with a lit lip, its spoil heaped along both sides. */
function furrow(
  stage: Stage,
  trail: readonly Step[],
  age: number,
  left: number,
) {
  const g = stage.fx.floorSolid,
    n = trail.length;
  if (n < 2) return;
  for (let i = 1; i < n; i++) {
    const a = trail[i - 1],
      b = trail[i],
      seen = smooth((AFTERMATH - (age - b.at)) / 0.6) * left;
    if (seen <= 0.01) continue;
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      nx = -(b.y - a.y) / l,
      ny = (b.x - a.x) / l,
      wide = (k: number) =>
        (9 + 15 * hash(k * 3.3)) * smooth((k % 50) / 3 + 0.25);
    const strip = (from: number, to: number, down: number) => [
      { x: a.x + nx * from, y: a.y + ny * from + down },
      { x: b.x + nx * to, y: b.y + ny * to + down },
    ];
    const cut = (grow: number, down: number) => [
      ...strip(wide(i - 1) * grow, wide(i) * grow, down),
      ...strip(-wide(i - 1 + 50) * grow, -wide(i + 50) * grow, down).reverse(),
    ];
    g.fillStyle(0xe9cf9e, 0.6 * seen).fillPoints(cut(1.25, 2), true);
    g.fillStyle(0x4a3120, 0.92 * seen).fillPoints(cut(1, 0), true);
    g.fillStyle(0x2b190f, 0.85 * seen).fillPoints(cut(0.6, -2), true);
    // From the second chapter on it cuts down to the heat.
    const heat = stage.chapter > 1 ? smooth(1 - (age - b.at) / 0.32) : 0;
    if (heat > 0.02)
      g.fillStyle(0xff8a24, heat * seen).fillPoints(cut(0.22, -1), true);
  }
  for (const [i, p] of trail.entries()) {
    if (stage.low && i % 2) continue;
    const seen = smooth((AFTERMATH - (age - p.at)) / 0.6) * left,
      side = i % 2 ? 1 : -1,
      q = trail[Math.min(n - 1, i + 1)],
      o = trail[Math.max(0, i - 1)],
      l = Math.hypot(q.x - o.x, q.y - o.y) || 1,
      off = side * (24 + 8 * hash(i));
    stage.put(
      `chunk-${i % 6}`,
      p.x - ((q.y - o.y) / l) * off,
      p.y + ((q.x - o.x) / l) * off,
      0,
      { scale: 0.42 + 0.3 * hash(i + 3), turn: i, alpha: seen },
    );
  }
}

export function drawCharge(stage: Stage, hit: Landing<Run>) {
  follow(stage, hit);
  const { age, kept, cast } = hit,
    trail = kept.trail!,
    seed = cast.id * 17,
    ux = Math.cos(cast.angle),
    uy = Math.sin(cast.angle);
  const struck = kept.stop ? kept.stop.at + BEAT : LONGEST,
    clears = clearsAt(hit, stage.state, struck);
  furrow(stage, trail, age, leftOf(age, clears));
  // A wall of dust behind it, rolling off to both sides.
  for (const [i, p] of trail.entries()) {
    if (i % (stage.low ? 4 : 2)) continue;
    const side = (i / 2) % 2 ? 1 : -1;
    drawBillow(
      stage,
      p.x - uy * side * 20,
      p.y + ux * side * 20,
      cast.angle + side * 1.9,
      age - p.at - 0.05,
      0.85,
      0.75 + 0.45 * hash(seed + i),
      seed + i,
    );
  }
  if (!kept.stop) return;
  const since = age - struck;
  if (since < 0) return;
  if (kept.crashed) {
    crash(stage, hit, since, clears - struck, seed);
    openCore(stage, hit);
  }
  // A miss: it skids to a stop and shoves up a heap of what it plowed.
  else
    for (let i = 0; i < 5; i++) {
      const a = cast.angle + (i - 2) * 0.55;
      drawBillow(
        stage,
        kept.stop.x + Math.cos(a) * 44,
        kept.stop.y + Math.sin(a) * 34,
        a,
        since,
        0.8,
        0.8,
        seed + i,
      );
    }
}
/** Into the pillar: the court bursts up in a fan ahead of it. */
function crash(
  stage: Stage,
  { kept, cast }: Landing<Run>,
  since: number,
  clears: number,
  seed: number,
) {
  const stop = kept.stop!,
    x = stop.x + Math.cos(cast.angle) * 46,
    y = stop.y + Math.sin(cast.angle) * 46,
    { low } = stage;
  kept.floor ??= fracture(x, y, 140, low ? 6 : 9, 12, seed);
  kept.rock ??= Array.from(
    { length: low ? 4 : 7 },
    (_, i, all = low ? 4 : 7) => {
      const angle = cast.angle + ((i + 0.5) / all - 0.5) * 3.6,
        far = 62 + 40 * hash(seed + i);
      return {
        x: x + Math.cos(angle) * far,
        y: y + Math.sin(angle) * far,
        angle,
        scale: 0.62 + 0.3 * hash(seed + i * 5),
        rises: 0.015 * i,
        sinks: 0.6 + 0.35 * hash(seed + i * 9),
        seed: seed + i * 7,
      };
    },
  );
  kept.stones ??= Array.from({ length: low ? 5 : 10 }, (_, i) => ({
    from: { x, y },
    angle: cast.angle + (hash(seed + i) - 0.5) * 5,
    speed: 90 + 170 * hash(seed + i * 3),
    up: 240 + 240 * hash(seed + i * 4),
    seed: seed + i * 13,
  }));
  const reach = smooth(since / 0.08),
    fade = leftOf(since, clears);
  drawBroken(stage, kept.floor, reach, fade, since);
  const light = breakLight(since, 0.35);
  if (light > 0.02 && !low) stage.glow(x, y, 110, 0xffa040, 0.7 * light, true);
  for (const rock of kept.rock) {
    rock.sinks = Math.min(rock.sinks, clears);
    drawHeaved(stage, slabOf(rock), rock, since);
  }
  drawStones(stage, kept.stones, since, clears + 0.35, 0.85);
  // Its dust rolls on past the pillar: none of it over the ram, whose broken
  // armor is what there is to see now.
  const rolls = low ? 2 : 4;
  for (let i = 0; i < rolls; i++) {
    const a = cast.angle + ((i + 0.5) / rolls - 0.5) * 2.2;
    drawBillow(
      stage,
      x + Math.cos(a) * 84,
      y + Math.sin(a) * 84,
      a,
      since,
      0.7,
      0.85 + 0.25 * hash(seed + i),
      seed + i,
    );
  }
}
/** While its core is open its breastplate lies where it broke on the pillar. */
function openCore(stage: Stage, { age, kept }: Landing<Run>) {
  const { exposedUntil } = stage.state.raid!,
    left = exposedUntil - stage.state.time;
  if (left <= 0) return;
  const at = (kept.opened ??= { ...breastOf(stage), at: age });
  drawBreastplate(stage, at, age - at.at, smooth(left / 0.35));
}
