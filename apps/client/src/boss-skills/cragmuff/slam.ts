// Ground Slam, Cragmuff's signature: the court itself breaks, out to exactly
// the circle that hits, and heaves up in slabs into the lip of a crater.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { drawCracks, fracture, type Fracture } from "../kit/court";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { seamLight } from "../strike-light";
import { thrownRound, type Throw } from "../kit/thrown";
import {
  breakLook,
  clearOfMarks,
  clearOfPillars,
  drawBillow,
  drawBroken,
  drawHeaved,
  drawPuffs,
  drawRim,
  drawShock,
  drawStones,
  heavedRings,
  slabOf,
  type Heaved,
} from "./rock";

export const SLAM_LIFE = AFTERMATH;
interface Broken {
  floor: Fracture;
  rock: Heaved[];
  stones: Throw[];
}
type Slam = Landing<Broken>;

/** Rings of slabs, the lip of a crater: [share of the radius, how many, size],
 * for a circle of 270; a smaller one has room for fewer. Their feet stay
 * inside what it hits. */
export const SLABS: [number, number, number][] = [
  [0.46, 6, 0.66],
  [0.8, 15, 1],
];
/** The same on Low: fewer. */
export const FEW_SLABS: typeof SLABS = [[0.8, 7, 1.05]];
/** Between one ring and the next (s): all up within a tenth of the hit. */
export const RING_DELAY = 0.045;
/** They stand this long before they sink back (s). */
const HOLDS = 0.56;

const ringsFor = (radius: number, rings: typeof SLABS): typeof SLABS =>
  rings.map(([far, count, size]) => [
    far,
    Math.round(count * Math.min(1, radius / 240)),
    size,
  ]);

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
export function drawSlam(stage: Stage, hit: Slam) {
  const { cast, age, kept } = hit,
    { x, y, radius } = cast,
    seed = cast.id * 17,
    { fx, low, chapter } = stage;
  kept.floor ??= fracture(x, y, radius, low ? 8 : 11, 11 + chapter * 2, seed);
  kept.rock ??= clearOfMarks(
    clearOfPillars(
      heavedRings(
        x,
        y,
        radius,
        ringsFor(radius, low ? FEW_SLABS : SLABS),
        RING_DELAY,
        HOLDS,
        seed,
      ),
      stage.state.raid!.pillars,
    ),
    // The Twin Slam's second ring is on the floor already.
    stage.state.raid!.warnings.filter(
      (w) => w.at > stage.state.time && w.kind === cast.kind,
    ),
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
  const clears = clearsAt(hit, stage.state),
    fade = leftOf(age, clears),
    reach = smooth(age / 0.09) * 1.02,
    seams = seamLight(hit, stage.state);
  drawBroken(stage, kept.floor, reach, fade, age, seams);
  drawShock(stage, x, y, radius, age);
  drawRim(stage, x, y, radius, age);
  for (const rock of kept.rock) {
    rock.sinks = Math.min(rock.sinks, clears);
    // Beyond the middle a slab's face is turned to the light; nearer, its back.
    drawHeaved(
      stage,
      slabOf(rock),
      rock,
      age,
      {},
      rock.y < y ? seams?.strength : 0,
    );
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
  drawStones(stage, kept.stones, age - 0.02, clears + 0.35, 0.8);
  // Dust thrown up along the edge of the break.
  drawPuffs(stage, x, y, radius * 0.88, low ? 3 : 12, age - 0.03, 1, seed);
}
