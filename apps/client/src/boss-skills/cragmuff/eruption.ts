// Chasing Eruption: a crack runs from the ram's hooves to the mark, the
// floor there domes and strains, and a clump of basalt columns is pushed up
// through it, no higher than a raider's feet, then sinks back the way it came.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { CRAGMUFF_FEET } from "../../boss-cragmuff";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import { drawCracks, fracture, type Crack, type Fracture } from "../kit/court";
import type { Landing } from "../kit/landings";
import { clamp, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound, type Throw } from "../kit/thrown";
import {
  breakLight,
  breakLook,
  drawBroken,
  drawHeaved,
  drawRim,
  drawStones,
  type Heaved,
} from "./rock";

export const ERUPTION_LIFE = AFTERMATH;
/** Chips of the columns. */
const BASALT = 0x8d7f80;

/** A crack that has run `reach` (0 to 1) of the way from one place to another. */
export function drawRunning(
  stage: Stage,
  from: { x: number; y: number },
  to: { x: number; y: number },
  reach: number,
  alpha: number,
  width: number,
  seed: number,
) {
  const dx = to.x - from.x,
    dy = to.y - from.y,
    l = Math.hypot(dx, dy) || 1,
    n = Math.max(3, Math.round(l / 34)),
    go = clamp(reach);
  if (go <= 0 || alpha <= 0) return;
  const points: Crack["points"] = Array.from({ length: n + 1 }, (_, i) => {
    const f = (i / n) * go,
      off = i && i < n ? (hash(seed + i) - 0.5) * 24 : 0;
    return {
      x: from.x + dx * f - (dy / l) * off,
      y: from.y + dy * f + (dx / l) * off,
    };
  });
  drawCracks(
    stage.fx.floorSolid,
    [{ points, width, from: 0 }],
    1,
    breakLook(stage.chapter, alpha, 0),
  );
  // Its tip is where to look: a warning, whole on Low too.
  const tip = points[n];
  if (go < 1)
    stage.fx.essential(() =>
      stage.glow(tip.x, tip.y, 22, 0xffb43c, 0.75 * alpha, true),
    );
}

export function eruptionWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.25,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start)),
    { boss } = stage;
  if (stage.time >= w.at) return;
  drawRunning(
    stage,
    { x: boss.x, y: boss.y + CRAGMUFF_FEET * 0.6 },
    w,
    u * 1.35,
    1,
    11,
    w.id,
  );
  // It has arrived: the floor over it swells and starts to give.
  const strain = smooth((u - 0.7) / 0.3);
  if (strain > 0)
    drawBroken(
      stage,
      fracture(w.x, w.y, w.radius * 0.62, 7, 7, w.id * 17),
      strain,
      0.9 * strain,
      0,
    );
}
interface Erupted {
  floor: Fracture;
  columns: (Heaved & { picture: string })[];
  stones: Throw[];
}
/** A low clump in the middle and those that stand shoulder to shoulder round it. */
export function columnsIn(low: boolean, { cast }: Landing, seed: number) {
  const round = low ? 4 : 5;
  return Array.from({ length: round + 1 }, (_, i) => {
    const s = seed + i * 7,
      // One right in front: those beside the raider stand clear of them.
      angle = TAU / 4 + ((i + 0.12 * hash(s)) / round) * TAU,
      far = i ? cast.radius * 0.65 : 0;
    return {
      x: cast.x + Math.cos(angle) * far,
      // The middle one is behind whoever it came up under.
      y: cast.y + (i ? Math.sin(angle) * far : 4),
      angle,
      scale: (cast.radius / 100) * (i ? 0.84 : 0.8),
      rises: i ? 0.02 + 0.05 * hash(s + 3) : 0,
      sinks: 0.62 + 0.2 * hash(s + 4),
      seed: s,
      picture: `basalt-${s % 3}`,
    };
  });
}
export function drawEruption(stage: Stage, hit: Landing<Erupted>) {
  const { cast, age, kept } = hit,
    { x, y, radius } = cast,
    { low, fx } = stage,
    seed = cast.id * 17;
  kept.floor ??= fracture(x, y, radius, low ? 6 : 9, 11, seed);
  kept.columns ??= columnsIn(low, hit, seed);
  kept.stones ??= thrownRound(
    x,
    y,
    radius * 0.5,
    low ? 3 : fx.lavish ? 8 : 5,
    [50, 140],
    [200, 380],
    seed + 7,
  );
  const clears = clearsAt(hit, stage.state),
    fade = leftOf(age, clears);
  drawBroken(stage, kept.floor, smooth(age / 0.06), fade, age);
  drawRim(stage, x, y, radius, age, 16);
  // Lit from below as it comes, for a moment.
  const light = breakLight(age, 0.32);
  if (light > 0.02 && !low)
    stage.glow(x, y, radius * 0.85, 0xffa040, 0.7 * light, true);
  for (const piece of kept.columns) {
    piece.sinks = Math.min(piece.sinks, clears);
    drawHeaved(stage, piece.picture, piece, age);
  }
  drawStones(stage, kept.stones, age, clears + 0.35, 0.65, { tint: BASALT });
}
