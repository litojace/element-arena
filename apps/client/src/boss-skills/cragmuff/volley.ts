// Rock Volley: a handful of great boulders fills the cone. All land as it
// strikes, bounce once and break in halves, which lie with their pale insides
// up. What it hits is the cone: its floor scoured, its edges chipped.
import type { BossCast } from "../../boss-performance";
import { pillarStop } from "../../grumble-attack-fx";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import { fracture, type Fracture, type Point } from "../kit/court";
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
/** A boulder's break in the floor (px). */
const CRATER = 62;
/** Its one bounce: how far on, how high (px), and how long (s). */
const ON = 26,
  HOP = 30,
  BOUNCE = 0.2;
/** How far its halves roll apart (px). */
const APART = 27;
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
/** It bounces once down the cone, or back off a pillar, and breaks in two. */
function drawBoulder(
  stage: Stage,
  b: Boulder,
  aim: number,
  age: number,
  fade: number,
) {
  const u = clamp(age / BOUNCE),
    x = b.to.x + Math.cos(aim) * ON * u,
    y = b.to.y + Math.sin(aim) * ON * u;
  stage.fx.floorSolid
    .fillStyle(0x1c0f08, 0.34 * fade)
    .fillEllipse(x + 6, y + 9, (84 + 30 * u) * b.scale, 46 * b.scale);
  if (u < 1) {
    stage.put(
      `boulder-${rolled(b.seed + age * 12)}`,
      x,
      y,
      Math.sin(u * Math.PI) * HOP,
      { scale: b.scale },
    );
    return;
  }
  const open = easeOut((age - BOUNCE) / 0.22),
    // They rock on their backs as they settle.
    rocks = Math.sin(age * 19) * 0.13 * smooth((0.75 - age) / 0.45);
  for (const side of [-1, 1])
    stage.put(
      `half-${side < 0 ? 0 : 1}`,
      x + side * APART * open * b.scale,
      y + side * 7 * open,
      0,
      {
        scale: b.scale,
        turn: side * (0.1 * open + rocks),
        alpha: fade,
        tint: blend(0xffffff, COLD, 0.6 * smooth((age - 0.4) / 0.4)),
      },
    );
}
interface Burst {
  boulders: Boulder[];
  craters: Fracture[];
  stones: Throw[];
}
export function drawVolley(stage: Stage, hit: Landing<Burst>) {
  const { cast, age, kept } = hit,
    { low } = stage;
  kept.boulders ??= bouldersOf(stage, cast);
  kept.craters ??= kept.boulders.map((b) =>
    fracture(b.to.x, b.to.y, CRATER * (0.8 + 0.3 * b.scale), 6, 8, b.seed),
  );
  // Chips, as each one breaks.
  kept.stones ??= kept.boulders.flatMap((b) =>
    Array.from({ length: low ? 1 : 3 }, (_, i) => ({
      from: b.to,
      angle: aimOf(cast) + (hash(b.seed + i * 5) - 0.5) * 2.6,
      speed: 40 + 60 * hash(b.seed + i * 3),
      up: 150 + 160 * hash(b.seed + i * 7),
      seed: b.seed + i * 19,
    })),
  );
  const clears = clearsAt(hit, stage.state),
    fade = leftOf(age, clears);
  scour(stage, cast, age);
  for (const floor of kept.craters)
    drawBroken(stage, floor, smooth(age / 0.07), fade, age);
  for (const b of kept.boulders)
    drawBoulder(stage, b, aimOf(cast) + (b.stopped ? Math.PI : 0), age, fade);
  drawStones(stage, kept.stones, age - BOUNCE, clears + 0.35 - BOUNCE, 0.6);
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
/** Grit driven down the cone to its very edge, and that edge chipped. */
function scour(stage: Stage, w: Cone, age: number) {
  const g = stage.fx.floorSolid,
    aim = aimOf(w),
    spread = w.spread ?? 0.45,
    at = (r: number, k: number) => ({
      x: w.x + Math.cos(aim + k * spread) * r,
      y: w.y + Math.sin(aim + k * spread) * r,
    });
  const arc = (r: number) =>
    Array.from({ length: 13 }, (_, i) => at(r, i / 6 - 1));
  const u = age / 0.24;
  if (u < 1) {
    const front = w.radius * (0.3 + 0.7 * easeOut(u * 1.5));
    for (const [deep, alpha] of [
      [0.42, 0.2],
      [0.2, 0.3],
      [0.05, 0.6],
    ])
      g.fillStyle(0xfff0cf, alpha * (1 - smooth((u - 0.35) / 0.65))).fillPoints(
        [...arc(front), ...arc(front * (1 - deep)).reverse()],
        true,
      );
  }
  const seen = smooth(age / 0.04) * smooth((0.9 - age) / 0.6);
  if (seen <= 0.01) return;
  g.fillStyle(0x4a2f1c, 0.8 * seen);
  // Round its far end, then up both sides.
  for (let i = 0; i < 18; i++) {
    const k = ((i + 0.2 * hash(i)) / 18) * 2 - 1,
      wide = 0.11 * (0.5 + 0.45 * hash(i + 9)),
      deep = 5 + 6 * hash(i + 4);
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
