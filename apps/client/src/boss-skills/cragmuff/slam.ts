// Ground Slam, Cragmuff's signature: the court itself breaks, out to exactly
// the circle that hits. In two designs to choose from.
import type { Snapshot } from "@arena/shared";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { drawCracks, drawPlates, fracture, type Fracture } from "../kit/court";
import type { Landing } from "../kit/landings";
import { clamp, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound, type Throw } from "../kit/thrown";
import {
  breakLight,
  breakLook,
  drawBillow,
  drawHeaved,
  drawStones,
  heavedRings,
  type Heaved,
} from "./rock";

export const SLAM_LIFE = 2.6;
interface Broken {
  floor: Fracture;
  rock: Heaved[];
  stones: Throw[];
}
type Slam = Landing<Broken>;

/** What sets one design apart: its rock, how it stands and how it goes. */
interface SlamDesign {
  piece: "slab" | "spire";
  /** Rings of rock: [share of the radius, how many, size]. */
  rings: [number, number, number][];
  /** The same on Low: fewer, larger. */
  few: [number, number, number][];
  /** Between one ring and the next (s): all up within a tenth of the hit. */
  delay: number;
  holds: number;
}
/** A: the court heaves up in slabs, into the lip of a crater. */
export const BROKEN_COURT: SlamDesign = {
  piece: "slab",
  rings: [
    [0.47, 6, 0.66],
    [0.85, 15, 1],
  ],
  few: [[0.85, 11, 1.15]],
  delay: 0.045,
  holds: 0.85,
};
/** B: a crown of stone spires, amber in their breaks. */
export const STONE_CROWN: SlamDesign = {
  piece: "spire",
  rings: [
    [0.5, 5, 0.6],
    [0.86, 11, 0.98],
  ],
  few: [[0.86, 8, 1.05]],
  delay: 0.05,
  holds: 0.8,
};

/** Another slam on its way: the one landing now is still listed, and due. */
export const slamComing = (state: Snapshot) =>
  state.raid!.warnings.some((w) => w.kind === "slam" && w.at > state.time);

/** Before it lands: the floor strains under it, then holds its breath. */
export function slamWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.25,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start));
  if (u < 0.35) return;
  const strain = smooth((u - 0.35) / 0.5);
  drawCracks(
    stage.fx.floorSolid,
    fracture(w.x, w.y, w.radius * 0.5, 7, 7, w.id).cracks,
    strain,
    breakLook(stage.chapter, 0.9, 0),
  );
  if (!stage.fx.lavish) return;
  // Grit lifts off the floor and hangs, still, for the last moment.
  const left = w.at - stage.time;
  for (let i = 0; i < 9; i++) {
    const s = w.id * 7 + i * 11,
      a = ((i + hash(s)) / 9) * TAU,
      r = w.radius * (0.3 + 0.55 * hash(s + 1)),
      hop = Math.abs(Math.sin(u * 26 + i * 2)) * 6 * strain,
      hang = (14 + 26 * hash(s + 2)) * smooth(1 - left / 0.28);
    stage.put(
      `chunk-${i % 6}`,
      w.x + Math.cos(a) * r,
      w.y + Math.sin(a) * r,
      left < 0.28 ? Math.max(hop, hang) : hop,
      { scale: 0.3 + 0.2 * hash(s + 3), turn: i, alpha: strain },
    );
  }
}

/** The blow and what it leaves. */
export function drawSlam(stage: Stage, hit: Slam, design: SlamDesign) {
  const { cast, age, kept } = hit,
    { x, y, radius } = cast,
    seed = cast.id * 17,
    { fx, low, chapter } = stage;
  kept.floor ??= fracture(x, y, radius, low ? 8 : 11, 11 + chapter * 2, seed);
  kept.rock ??= heavedRings(
    x,
    y,
    radius,
    low ? design.few : design.rings,
    design.delay,
    design.holds,
    seed,
  );
  kept.stones ??= thrownRound(
    x,
    y,
    radius * 0.7,
    fx.lavish ? 11 : 5,
    [60, 150],
    [260, 470],
    seed + 7,
  );
  const fade = smooth((SLAM_LIFE - age) / 0.7);
  const reach = smooth(age / 0.09) * 1.02;
  drawPlates(fx.floorSolid, kept.floor.plates, reach, fade);
  drawCracks(
    fx.floorSolid,
    kept.floor.cracks,
    reach,
    breakLook(chapter, fade, age),
  );
  shock(stage, x, y, radius, age);
  rim(stage, x, y, radius, age);
  const light = breakLight(age, 0.45);
  if (light > 0.02)
    stage.glow(x, y, radius * 0.62, 0xffa040, 0.75 * light, true);
  // A second slam coming: the rock goes down early, clear of its warning.
  if (slamComing(stage.state))
    for (const rock of kept.rock) rock.sinks = Math.min(rock.sinks, 0.38);
  for (const rock of kept.rock) {
    drawHeaved(stage, design.piece, rock, age);
    // Where it breaks up again it goes in a puff of its own dust.
    if (fx.lavish && rock.seed % 2)
      drawBillow(
        stage,
        rock.x,
        rock.y,
        rock.angle,
        age - rock.sinks - 0.08,
        0.6,
        0.62,
        rock.seed,
      );
  }
  drawStones(stage, kept.stones, age - 0.02, 1.7, 0.8);
  // Dust thrown up along the edge of the break.
  const puffs = low ? 6 : 12;
  for (let i = 0; i < puffs; i++) {
    const a = ((i + 0.5 * hash(seed + i)) / puffs) * TAU;
    drawBillow(
      stage,
      x + Math.cos(a) * radius * 0.88,
      y + Math.sin(a) * radius * 0.88,
      a,
      age - 0.03,
      0.95,
      0.8 + 0.35 * hash(seed + i * 3),
      seed + i,
    );
  }
}
/** The blow running out through the floor as a ring of grit, to its edge. */
function shock(
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  age: number,
) {
  const u = age / 0.22;
  if (u >= 1) return;
  const r = radius * (0.25 + 0.72 * smooth(u * 1.6)),
    fade = 1 - smooth((u - 0.4) / 0.6);
  for (const [wide, alpha] of [
    [34, 0.22],
    [16, 0.4],
    [5, 0.75],
  ])
    stage.fx.floorSolid
      .lineStyle(wide * (1 - 0.5 * u), 0xfff0cf, alpha * fade)
      .strokeCircle(x, y, r - wide / 2);
}
/** The edge of what it hit, cut into the floor: a ring that breaks up. */
function rim(stage: Stage, x: number, y: number, radius: number, age: number) {
  const seen = smooth(age / 0.04) * smooth((0.9 - age) / 0.6);
  if (seen <= 0.01) return;
  const g = stage.fx.floorSolid;
  for (let i = 0; i < 26; i++) {
    const a = ((i + 0.6 * hash(i)) / 26) * TAU,
      span = (TAU / 26) * (0.5 + 0.45 * hash(i + 9)) * (1 - 0.4 * age),
      wide = 5 + 5 * hash(i + 4);
    const at = (r: number, k: number) => ({
      x: x + Math.cos(a + k * span) * r,
      y: y + Math.sin(a + k * span) * r,
    });
    const shard = [
      at(radius, 0),
      at(radius, 1),
      at(radius - wide, 0.8),
      at(radius - wide * 0.7, 0.15),
    ];
    g.fillStyle(0x4a2f1c, 0.8 * seen).fillPoints(shard, true);
  }
}
