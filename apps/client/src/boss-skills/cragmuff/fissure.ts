// The Ascendant's fissure: the furrow an Avalanche Charge left splits down
// its middle, glows and bulges, then throws up the court and the amber under
// it, from one end to the other.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import { drawCracks, type Crack } from "../kit/court";
import type { Point } from "../kit/plain";
import type { Landing } from "../kit/landings";
import { clamp, hash, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import {
  breakLook,
  clearOfPillars,
  drawBillow,
  drawHeaved,
  drawStones,
  slabOf,
  type Heaved,
} from "./rock";

export const FISSURE_LIFE = AFTERMATH;
/** From one end of the line to the other (s), as today. */
const RUNS = 0.18;
interface Line {
  x: number;
  y: number;
  tx: number;
  ty: number;
  radius: number;
  id: number;
}
/** A place `f` (0 to 1) down the line, `off` px to its left. */
const downLine = (w: Line, f: number, off: number): Point => {
  const dx = w.tx - w.x,
    dy = w.ty - w.y,
    l = Math.hypot(dx, dy) || 1;
  return {
    x: w.x + dx * f - (dy / l) * off,
    y: w.y + dy * f + (dx / l) * off,
  };
};
const longOf = (w: Line) => Math.hypot(w.tx - w.x, w.ty - w.y);

/** The seam and the breaks that leave it for both edges of the lane. */
function seamOf(w: Line, width: number): Crack[] {
  const n = Math.max(3, Math.round(longOf(w) / 42)),
    seam = Array.from({ length: n + 1 }, (_, i) =>
      downLine(w, i / n, i && i < n ? (hash(w.id * 7 + i) - 0.5) * 30 : 0),
    );
  return [
    { points: seam, width: width * 1.6, from: 0 },
    // From the other end too, so that it is as wide all the way.
    { points: [...seam].reverse(), width: width * 1.6, from: 0 },
    ...seam.slice(1, -1).map((from, i) => {
      const side = i % 2 ? 1 : -1,
        s = w.id * 5 + i;
      return {
        points: [
          from,
          downLine(w, (i + 1.3) / n, side * w.radius * 0.5),
          downLine(w, (i + 1.2 + 0.7 * hash(s)) / n, side * w.radius * 0.94),
        ],
        width: width * 0.6,
        from: 0.35,
      };
    }),
  ];
}
export function fissureWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.05,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start));
  if (stage.time >= w.at) return;
  drawCracks(
    stage.fx.floorSolid,
    seamOf(w, 9 + 8 * u),
    0.4 + 0.6 * smooth(u),
    breakLook(stage.chapter, 1, 0),
  );
  // Hot under it: a warning, whole on Low too, where there are half as many.
  const n = Math.max(2, Math.round(longOf(w) / (stage.low ? 260 : 150)));
  stage.fx.essential(() => {
    for (let i = 0; i < n; i++) {
      const at = downLine(w, (i + 0.5) / n, 0);
      stage.glow(at.x, at.y, 28 + 22 * u, 0xffa040, 0.2 + 0.45 * u, true);
    }
  });
}

type Piece = Heaved & { picture: string };
interface Erupted {
  seam: Crack[];
  rock: Piece[];
  stones: Throw[];
}
/** Slabs shoved up to both edges, and amber between them down the middle. */
function risen(stage: Stage, w: Line): Piece[] {
  const long = longOf(w),
    n = Math.max(2, Math.round(long / (stage.low ? 150 : 82))),
    aim = Math.atan2(w.ty - w.y, w.tx - w.x);
  const all = Array.from({ length: n }, (_, i) => {
    const f = (i + 0.5) / n,
      s = w.id * 17 + i * 11,
      amber = i % 3 === 1,
      sides = amber ? [0] : stage.low ? [i % 2 ? 1 : -1] : [-1, 1];
    return sides.map((side): Piece => {
      const at = downLine(
          w,
          f + (0.12 * side + 0.5 * (hash(s + 5 * side) - 0.5)) / n,
          side * w.radius * (0.46 + 0.22 * hash(s + side)),
        ),
        piece = {
          ...at,
          angle: aim + (side * Math.PI) / 2 + 0.9 * (hash(s + 7 * side) - 0.5),
          scale: amber
            ? 0.6 + 0.12 * hash(s + 2)
            : 0.44 + 0.34 * hash(s + 2 + side),
          rises: f * RUNS,
          sinks: 0.55 + 0.25 * hash(s + 3 + side),
          seed: s + side,
        };
      return {
        ...piece,
        picture: amber ? `cluster-${i % 3}` : slabOf(piece),
      };
    });
  }).flat();
  return clearOfPillars(all, stage.state.raid!.pillars) as Piece[];
}
export function drawFissure(stage: Stage, hit: Landing<Erupted>) {
  const { cast, age, kept } = hit,
    { low } = stage;
  kept.seam ??= seamOf(cast, 17);
  kept.rock ??= risen(stage, cast);
  kept.stones ??= Array.from({ length: low ? 4 : 11 }, (_, i) => {
    const s = cast.id * 13 + i * 7;
    return {
      from: downLine(cast, (i + hash(s)) / (low ? 4 : 11), 0),
      angle: hash(s + 1) * 6.28,
      speed: 40 + 70 * hash(s + 2),
      up: 200 + 210 * hash(s + 3),
      seed: s,
    };
  });
  const clears = clearsAt(hit, stage.state);
  drawCracks(
    stage.fx.floorSolid,
    kept.seam,
    1,
    breakLook(stage.chapter, leftOf(age, clears), age),
  );
  edges(stage, cast, age);
  for (const piece of kept.rock) {
    piece.sinks = Math.min(piece.sinks, clears);
    drawHeaved(stage, piece.picture, piece, age);
    if (!low && piece.seed % 2)
      drawBillow(
        stage,
        piece.x,
        piece.y,
        piece.angle,
        age - piece.rises,
        0.8,
        0.75,
        piece.seed,
      );
  }
  drawStones(stage, kept.stones, age - RUNS / 2, clears + 0.3, 0.7);
}
/** Both edges of what it hit, chipped along their whole length. */
function edges(stage: Stage, w: Line, age: number) {
  const seen = smooth(age / 0.04) * smooth((0.9 - age) / 0.6);
  if (seen <= 0.01) return;
  const n = Math.round(longOf(w) / 44),
    g = stage.fx.floorSolid.fillStyle(0x4a2f1c, 0.8 * seen);
  for (const side of [-1, 1])
    for (let i = 0; i < n; i++) {
      const f = (i + 0.3 * hash(i + side)) / n,
        long = (0.5 + 0.4 * hash(i + 5)) / n,
        deep = 5 + 6 * hash(i + 7);
      g.fillPoints(
        [
          downLine(w, f, side * w.radius),
          downLine(w, Math.min(1, f + long), side * w.radius),
          downLine(w, f + long * 0.6, side * (w.radius - deep)),
        ],
        true,
      );
    }
}
