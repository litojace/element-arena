// Rock Volley: boulders shaken out of the fleece fly the length of the cone
// and all land as it strikes, each bursting where it falls. What it hits is
// the cone, so the cone is what breaks: its floor scoured, its edges chipped.
import type { BossCast } from "../../boss-performance";
import { pillarStop } from "../../grumble-attack-fx";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import { fracture, type Fracture, type Point } from "../kit/court";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import { drawBillow, drawBroken, drawStones } from "./rock";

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
  seed: number;
}
/** Rows down the cone: [share of its length, how many boulders]. */
const ROWS: [number, number][] = [
  [0.32, 2],
  [0.6, 3],
  [0.88, 4],
];
const FEW_ROWS: typeof ROWS = [
  [0.4, 1],
  [0.66, 2],
  [0.9, 2],
];
/** A boulder's break in the floor (px). */
const CRATER = 64;
const aimOf = (w: Cone) => Math.atan2(w.ty - w.y, w.tx - w.x);

/** Where a boulder comes down: to one side of a pillar in its way, if it can. */
function landing(stage: Stage, w: Cone, across: number, far: number) {
  let stopped: Point | undefined;
  for (const aside of [0, 0.3, -0.3, 0.6, -0.6]) {
    const k = across + aside;
    if (Math.abs(k) > 0.95) continue;
    const angle = aimOf(w) + k * (w.spread ?? 0.45) * 0.92,
      to = {
        x: clamp(w.x + Math.cos(angle) * w.radius * far, 90, 1510),
        y: clamp(w.y + Math.sin(angle) * w.radius * far, 90, 810),
      },
      stop = pillarStop(stage.state.raid!, w.x, w.y, to.x, to.y);
    if (!stop) return to;
    stopped ??= stop;
  }
  // Nothing gets past the pillar: that is where to hide.
  return stopped!;
}
function bouldersOf(stage: Stage, w: Cone): Boulder[] {
  return (stage.low ? FEW_ROWS : ROWS).flatMap(([far, count], row) =>
    Array.from({ length: count }, (_, i) => {
      const seed = w.id * 13 + row * 7 + i,
        across = ((i + 0.5) / count) * 2 - 1 + (hash(seed) - 0.5) * 0.25,
        off = aimOf(w) + (hash(seed + 2) - 0.5) * 1.6;
      return {
        from: { x: w.x + Math.cos(off) * 40, y: w.y + Math.sin(off) * 24 },
        to: landing(stage, w, across, far - 0.05 * hash(seed + 1)),
        flight: 0.42 + 0.2 * far,
        lob: 90 + 70 * hash(seed + 3),
        scale: 1.05 + 0.5 * hash(seed + 4),
        seed,
      };
    }),
  );
}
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
      .fillEllipse(x + up * 0.2, y + 4, 44 * b.scale, 24 * b.scale);
    stage.put(`chunk-${b.seed % 6}`, x, y, up, {
      scale: b.scale,
      turn: u * 6 * (hash(b.seed + 5) > 0.5 ? 1 : -1),
    });
  }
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
  kept.stones ??= kept.boulders.flatMap((b) =>
    Array.from({ length: low ? 1 : 3 }, (_, i) => ({
      from: b.to,
      // On down the cone, the way it was going.
      angle: aimOf(cast) + (hash(b.seed + i * 5) - 0.5) * 2.6,
      speed: 40 + 90 * hash(b.seed + i * 3),
      up: 170 + 200 * hash(b.seed + i * 7),
      seed: b.seed + i * 19,
    })),
  );
  const clears = clearsAt(hit, stage.state),
    fade = leftOf(age, clears);
  scour(stage, cast, age);
  for (const floor of kept.craters)
    drawBroken(stage, floor, smooth(age / 0.07), fade, age);
  drawStones(stage, kept.stones, age, clears + 0.35, 0.95);
  for (const b of kept.boulders)
    for (let i = 0; i < (low ? 1 : 2); i++)
      drawBillow(
        stage,
        b.to.x,
        b.to.y,
        aimOf(cast) + (i ? 1.4 : -1),
        age - 0.02 * i,
        0.8,
        0.95 + 0.3 * hash(b.seed + i),
        b.seed + i,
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
