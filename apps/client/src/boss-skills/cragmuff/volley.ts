// Rock Volley: a handful of great rocks fills the cone. All land as it
// strikes and plunge into the floor, so what lies there is low. What it hits
// is the cone: its floor scoured, its edges chipped, up to what a pillar hides.
import type { BossCast } from "../../boss-performance";
import { pillarStop } from "../../grumble-attack-fx";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import { fracture, type Fracture } from "../kit/court";
import type { Point } from "../kit/plain";
import type { Landing } from "../kit/landings";
import { blend, clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import { COLD, drawBillow, drawBroken, drawStones } from "./rock";

export const VOLLEY_LIFE = AFTERMATH;
type Cone = Pick<
  RaidWarning | BossCast,
  "id" | "x" | "y" | "tx" | "ty" | "radius" | "spread"
>;
interface Boulder {
  from: Point;
  to: Point;
  /** How long it is in the air, and how high it goes. */
  flight: number;
  lob: number;
  scale: number;
  /** A pillar stopped it. */
  stopped: boolean;
  seed: number;
}
/** How many boulders fill the cone. */
const COUNT = { full: 6, low: 4 };
/** The places they choose from: shares of its length and of its width. */
const FAR = [0.34, 0.6, 0.85],
  ACROSS = [-0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84];
/** Any closer and one would lie on another (px). */
const BESIDE = 90;
/** How far the cracks round one run (px): just past the plates it tipped up. */
const CRATER = 58;
/** How far out that rim is (px). */
const RIM = 46;
const aimOf = (w: Cone) => Math.atan2(w.ty - w.y, w.tx - w.x);

/** Every place a boulder can reach, or where a pillar stops it. */
function places(stage: Stage, w: Cone) {
  return FAR.flatMap((far, row) =>
    ACROSS.map((across, i) => {
      const s = w.id * 13 + row * 7 + i,
        angle =
          aimOf(w) + (across + 0.1 * (hash(s) - 0.5)) * (w.spread ?? 0.45),
        length = w.radius * (far - 0.05 * hash(s + 1)),
        to = {
          x: clamp(w.x + Math.cos(angle) * length, 90, 1510),
          y: clamp(w.y + Math.sin(angle) * length, 90, 810),
        },
        // Nothing gets past the pillar: that is where to hide.
        stop = pillarStop(stage.state.raid!, w.x, w.y, to.x, to.y);
      return { to: stop ?? to, stopped: !!stop, seed: s };
    }),
  );
}
/**
 * Spread out over the open cone, each as far as can be from the rest; what is
 * left over breaks on the pillars in its way.
 */
export function bouldersOf(stage: Stage, w: Cone): Boulder[] {
  const all = places(stage, w),
    count = stage.low ? COUNT.low : COUNT.full,
    apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y),
    chosen: typeof all = [],
    room = (p: (typeof all)[number]) =>
      Math.min(Infinity, ...chosen.map((c) => apart(c.to, p.to)));
  for (const stopped of [false, true]) {
    const from = all.filter((p) => p.stopped === stopped);
    if (!chosen.length && from.length) chosen.push(from[w.id % from.length]);
    while (from.length && chosen.length < count) {
      const next = from.reduce((a, b) => (room(b) > room(a) ? b : a));
      if (room(next) < BESIDE) break;
      chosen.push(next);
    }
  }
  return chosen.map(({ to, stopped, seed }) => {
    const off = aimOf(w) + (hash(seed + 2) - 0.5) * 1.6;
    return {
      from: { x: w.x + Math.cos(off) * 40, y: w.y + Math.sin(off) * 24 },
      to,
      stopped,
      flight: 0.42 + (0.2 * apart(w, to)) / w.radius,
      lob: 90 + 70 * hash(seed + 3),
      scale: 0.86 + 0.24 * hash(seed + 4),
      seed,
    };
  });
}
/** Which of its six pictures it has rolled to. */
const rolled = (turn: number) => Math.floor(turn) % 6;

/** The boulders in the air, down on the beat it strikes. */
export function volleyWarning(stage: Stage, w: RaidWarning) {
  if (stage.time < w.at - 0.7) return;
  for (const b of bouldersOf(stage, w)) {
    const u = 1 - (w.at - stage.time) / b.flight;
    if (u < 0 || u > 1) continue;
    const x = mix(b.from.x, b.to.x, u),
      y = mix(b.from.y, b.to.y, u),
      up = 110 * (1 - u) + Math.sin(u * Math.PI) * b.lob;
    stage.fx.floorSolid
      .fillStyle(0x1c0f08, 0.34 * u)
      .fillEllipse(x + up * 0.2, y + 8, 84 * b.scale, 44 * b.scale);
    stage.put(`boulder-${rolled(b.seed + stage.sway * 9)}`, x, y, up, {
      scale: b.scale,
    });
  }
}
/** Settled, this share of its height shows: too low for anyone to hide behind. */
export const SETTLED = 0.5;
/** It lies where it struck, then sinks and goes dark: no cover like a pillar. */
function drawSunk(stage: Stage, b: Boulder, age: number, fade: number) {
  const over = smooth((age - 0.3) / 0.5),
    shaken = 1 - 0.14 * Math.exp(-age * 14) * Math.cos(age * 34);
  stage.fx.floorSolid
    .fillStyle(0x1c0f08, 0.34 * fade)
    .fillEllipse(b.to.x + 7, b.to.y + 9, 122 * b.scale, 62 * b.scale);
  stage.put(`sunk-${b.seed % 3}`, b.to.x, b.to.y, 0, {
    scale: b.scale,
    tall: shaken * mix(1, SETTLED, over),
    alpha: fade,
    tint: blend(0xffffff, COLD, 0.85 * over),
  });
}
interface Burst {
  boulders: Boulder[];
  craters: Fracture[];
  stones: Throw[];
  reach: number[];
}
export function drawVolley(stage: Stage, hit: Landing<Burst>) {
  const { cast, age, kept } = hit,
    { low } = stage;
  kept.boulders ??= bouldersOf(stage, cast);
  kept.craters ??= kept.boulders.map((b) =>
    fracture(b.to.x, b.to.y, CRATER * (0.8 + 0.3 * b.scale), 5, 6, b.seed),
  );
  // Chips of the floor, thrown up from the rim each one broke in it.
  kept.stones ??= kept.boulders.flatMap((b) =>
    Array.from({ length: low ? 1 : 3 }, (_, i) => {
      const angle = aimOf(cast) + (hash(b.seed + i * 5) - 0.5) * 2.6;
      return {
        from: {
          x: b.to.x + Math.cos(angle) * RIM * b.scale,
          y: b.to.y + Math.sin(angle) * RIM * b.scale,
        },
        angle,
        speed: 40 + 60 * hash(b.seed + i * 3),
        up: 150 + 160 * hash(b.seed + i * 7),
        seed: b.seed + i * 19,
      };
    }),
  );
  const clears = clearsAt(hit, stage.state),
    fade = leftOf(age, clears);
  kept.reach ??= reachOf(stage, cast);
  scour(stage, cast, kept.reach, age);
  for (const floor of kept.craters)
    drawBroken(stage, floor, smooth(age / 0.07), fade, age);
  for (const b of kept.boulders) drawSunk(stage, b, age, fade);
  drawStones(stage, kept.stones, age, clears + 0.35, 0.6);
  // A little dust where each came down, behind it.
  if (low) return;
  for (const b of kept.boulders)
    drawBillow(
      stage,
      b.to.x - Math.cos(aimOf(cast)) * 30,
      b.to.y - Math.sin(aimOf(cast)) * 30,
      aimOf(cast) + Math.PI,
      age,
      0.6,
      0.62,
      b.seed,
      { under: true },
    );
}
/** How finely the cone is looked at, from one side to the other. */
const RAYS = 32;
/** How far the volley gets along each ray (px): a pillar shelters the rest. */
export function reachOf(stage: Stage, w: Cone) {
  return Array.from({ length: RAYS + 1 }, (_, i) => {
    const a = aimOf(w) + ((i / RAYS) * 2 - 1) * (w.spread ?? 0.45),
      stop = pillarStop(
        stage.state.raid!,
        w.x,
        w.y,
        w.x + Math.cos(a) * w.radius,
        w.y + Math.sin(a) * w.radius,
      );
    return stop ? Math.hypot(stop.x - w.x, stop.y - w.y) : w.radius;
  });
}
/** A thin edge of dust runs down the cone to its end, and its edge is chipped. */
function scour(stage: Stage, w: Cone, reach: readonly number[], age: number) {
  const g = stage.fx.floorSolid,
    aim = aimOf(w),
    spread = w.spread ?? 0.45,
    at = (r: number, k: number) => ({
      x: w.x + Math.cos(aim + k * spread) * r,
      y: w.y + Math.sin(aim + k * spread) * r,
    }),
    reaches = (r: number, k: number) =>
      r <= reach[Math.round(((clamp(k, -1, 1) + 1) / 2) * RAYS)];
  const u = age / 0.3;
  if (u < 1 && !stage.calm) {
    const front = w.radius * (0.3 + 0.7 * easeOut(u * 1.4)),
      left = 1 - smooth((u - 0.25) / 0.75);
    for (let i = 0; i < RAYS; i++) {
      const a = (i / RAYS) * 2 - 1,
        b = ((i + 1) / RAYS) * 2 - 1;
      if (!reaches(front, a) || !reaches(front, b)) continue;
      // Ragged behind, so it is dust and not a line.
      const deep = 7 + 13 * hash(i + w.id);
      g.fillStyle(0xfff0cf, 0.5 * left).fillPoints(
        [at(front, a), at(front, b), at(front - deep, (a + b) / 2)],
        true,
      );
    }
  }
  const seen = smooth(age / 0.04) * smooth((0.9 - age) / 0.6);
  if (seen <= 0.01) return;
  g.fillStyle(0x4a2f1c, 0.8 * seen);
  // Round its far end, then up both sides.
  for (let i = 0; i < 18; i++) {
    const k = ((i + 0.2 * hash(i)) / 18) * 2 - 1,
      wide = 0.11 * (0.5 + 0.45 * hash(i + 9)),
      deep = 5 + 6 * hash(i + 4);
    if (!reaches(w.radius, k) || !reaches(w.radius, k + wide)) continue;
    g.fillPoints(
      [
        at(w.radius, k),
        at(w.radius, Math.min(1, k + wide)),
        at(w.radius - deep, Math.min(1, k + wide * 0.8)),
      ],
      true,
    );
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const r = w.radius * (0.12 + (0.86 * (i + 0.4 * hash(i + side))) / 12),
        long = w.radius * 0.05 * (0.6 + 0.6 * hash(i + 5)),
        deep = (4 + 5 * hash(i + 7)) / (r * spread);
      if (!reaches(r + long, side)) continue;
      g.fillPoints(
        [
          at(r, side),
          at(r + long, side),
          at(r + long * 0.7, side * (1 - deep)),
        ],
        true,
      );
    }
}
