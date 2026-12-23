/**
 * The Heights' rock, as its islands, its stepping stones and the Nest are
 * all cut from (LEAD, 22 Dec: flat triangles read as another game's art):
 * lavender stone in soft upright folds, lit from the sun's side, with thin
 * beds, a few cracks, and roots hanging over it from the turf above.
 */
import {
  clamp01,
  css,
  fbm,
  ink,
  mix,
  pen,
  rng,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import type { Box } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";

export interface RockLook {
  seed: number;
  /** The size of its folds: 1 an island's, less for a small stone. */
  k?: number;
  /** Distance: how far its colours pale into the haze. */
  far?: number;
  /** What its foot fades into (the cloud's own shade), and how much. */
  sink?: { into: RGB; from: number; most: number };
}

/** How far the stone stands out at a point: folds, lumps, grain. */
function relief(x: number, y: number, seed: number, k: number) {
  const sway = (fbm(x / (70 * k), y / (60 * k), seed + 1, 2) - 0.5) * 46 * k;
  const fold =
    1 - Math.abs(fbm((x + sway) / (34 * k), y / (150 * k), seed, 2) * 2 - 1);
  return (
    fold * 1.1 +
    fbm(x / (20 * k), y / (24 * k), seed + 2, 2) * 0.75 +
    fbm(x / 6, y / 6, seed + 3, 2) * 0.16
  );
}

/** Paint the stone's face over `box`, inside the clip the caller set. */
export function rockFace(
  c: Ctx,
  box: Box,
  light: HeightsLight,
  { seed, k = 1, far = 0, sink }: RockLook,
) {
  const middle = box.x + box.w / 2;
  texture(c, box.x, box.y, box.w, box.h, 2, (x, y) => {
    const here = relief(x, y, seed, k),
      d = 3 * k;
    const across = (relief(x + d, y, seed, k) - here) / k,
      down = (relief(x, y + d, seed, k) - here) / k;
    const u = (x - middle) / (box.w / 2),
      v = clamp01((y - box.y) / box.h);
    // The low sun on the folds turned to it, and on the island's own side;
    // what lies deep, or low under the ledge, in violet shade.
    const t =
      -light.side * across * 2.6 +
      down * 0.9 +
      light.side * u * 0.55 +
      (here - 1.15) * 0.55 -
      v * 0.3 +
      0.05;
    const bed = fbm(x / 130, y / 8, seed + 7, 2) > 0.62 ? 0.3 : 0;
    let col = mix(
      HEIGHTS.rock,
      HEIGHTS.rockBand,
      bed + clamp01(here - 0.9) * 0.6,
    );
    col = lit(col, Math.max(-1, Math.min(1, t)), light);
    if (t < 0) col = mix(col, HEIGHTS.rockDeep, Math.min(1, -t) * 0.42);
    if (sink)
      col = mix(
        col,
        sink.into,
        clamp01((v - sink.from) / (1 - sink.from)) * sink.most,
      );
    col = mix(col, light.haze, far);
    return [col[0], col[1], col[2], 255];
  });
}

/** Cracks wandering down the face from `tops`, some of them forking. */
export function cracks(
  c: Ctx,
  tops: readonly (readonly [number, number])[],
  long: number,
  seed: number,
) {
  const r = rng(seed + 90);
  const run = (x: number, y: number, length: number, w: number) => {
    const steps = 5;
    let lean = (r() - 0.5) * 0.9;
    c.beginPath();
    c.moveTo(x, y);
    for (let i = 0; i < steps; i++) {
      lean = lean * 0.4 + (r() - 0.5) * 1.3;
      x += (length / steps) * lean;
      y += length / steps;
      c.lineTo(x, y);
      if (w > 1.3 && i === 2 && r() < 0.65) {
        ink(c, w, 0.42);
        run(x, y, length * 0.4, w * 0.6);
        c.beginPath();
        c.moveTo(x, y);
      }
    }
    ink(c, w, 0.36);
  };
  for (const [x, y] of tops) run(x, y, long * (0.5 + r() * 0.6), 1.9);
}

/** A root hanging from (x, y) over the rock, `long`, thinning to a hair. */
export function root(
  c: Ctx,
  x: number,
  y: number,
  long: number,
  seed: number,
  light: HeightsLight,
) {
  const r = rng(seed);
  const bend = (r() < 0.5 ? -1 : 1) * long * (0.14 + r() * 0.12);
  // No two wander alike: how often one turns, and where its shoot leaves.
  const turns = 2 + r() * 4.5,
    from = 0.25 + r() * 0.4,
    slope = (r() - 0.5) * long * 0.3,
    forked = r() < 0.6;
  const at = (t: number): [number, number] => [
    x + Math.sin(t * turns) * bend * (0.35 + t * 0.65) + slope * t,
    y + t * long,
  ];
  const N = 14;
  const strand = (
    path: (t: number) => [number, number],
    thick: number,
    edge: boolean,
  ) => {
    for (let i = 0; i < N; i++) {
      c.beginPath();
      c.moveTo(...path(i / N));
      c.lineTo(...path((i + 1) / N));
      const w = thick * (1 - (i / N) * 0.8);
      c.lineCap = "round";
      if (edge) ink(c, w + 1.8, 0.5);
      else {
        c.lineWidth = pen(w);
        c.strokeStyle = css(
          lit(mix(HEIGHTS.root, HEIGHTS.wood, 0.55), 0.25, light),
        );
        c.stroke();
      }
    }
  };
  const [sx, sy] = at(from);
  const shoot = (t: number): [number, number] => [
    sx - Math.sign(bend) * (t * long * 0.16 + Math.sin(t * 3) * 3),
    sy + t * long * 0.34,
  ];
  for (const edge of [true, false]) {
    strand(at, 4.2, edge);
    if (forked) strand(shoot, 2.4, edge);
  }
}
