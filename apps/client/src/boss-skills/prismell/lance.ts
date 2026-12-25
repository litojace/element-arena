// Prism Lance and Refraction: light through a prism, white down the whole
// lane, that comes apart into its colors as it goes out. Thrown on by a mirror,
// it is that mirror's color.
import {
  PRISM_COLORS,
  PRISMATAIL,
} from "../../../../../packages/shared/src/raid-prismatail";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { blend, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import { breaks, drawSplinters, drawTeeth, flare, lit, star } from "./glass";
import { prismShards, raisePrism, spendPrism } from "./prism";
import { deep, GLASS, SPECTRUM } from "./palette";

export const LANCE_LIFE = 1.3;
/** How long the light stands in the lane, and is gone from it (s). */
const STANDS = 0.13,
  GONE = 0.5;
/** A mirror's glass above its foot (px). */
const MIRROR_UP = 22;

interface Lane {
  x: number;
  y: number;
  tx: number;
  ty: number;
  radius: number;
}
/** The mirror a lane starts from, if one does: its number. */
const mirrorAt = (stage: Stage, { x, y }: Lane) =>
  (stage.state.raid!.mirrors ?? []).findIndex(
    (m) => Math.hypot(m.x - x, m.y - y) < 4,
  );
/** What it comes apart into: all six colors, or shades of a mirror's own. */
const colorsOf = (mirror: number) =>
  mirror < 0
    ? SPECTRUM
    : [0.45, 0.2, -0.3, -0.15, 0.3, 0.5].map((k) =>
        k > 0 ? deep(PRISM_COLORS[mirror], k) : lit(PRISM_COLORS[mirror], -k),
      );
/** A stripe of the lane, from one side of it (-1) to the other (1). */
function stripe(
  { fx }: Stage,
  { x, y, tx, ty, radius }: Lane,
  from: number,
  to: number,
  color: number,
  alpha: number,
) {
  const long = Math.hypot(tx - x, ty - y) || 1,
    nx = (-(ty - y) / long) * radius,
    ny = ((tx - x) / long) * radius;
  fx.floorSolid.fillStyle(color, alpha).fillPoints(
    [
      { x: x + nx * from, y: y + ny * from },
      { x: tx + nx * from, y: ty + ny * from },
      { x: tx + nx * to, y: ty + ny * to },
      { x: x + nx * to, y: y + ny * to },
    ],
    true,
  );
}
/** Light goes into the prism, or runs together in the mirror that is next. */
export function lanceWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w),
    mirror = mirrorAt(stage, w),
    { solid } = stage.fx,
    from = { x: w.x, y: w.y - MIRROR_UP };
  // A thin line of it already lies down the lane, and quivers.
  const reach = easeOut(u * 1.5),
    thin = {
      ...w,
      tx: mix(w.x, w.tx, reach),
      ty: mix(w.y, w.ty, reach),
    };
  stripe(stage, thin, -0.1, 0.1, GLASS.white, 0.4 + 0.5 * u);
  if (mirror < 0) return raisePrism(stage, w, u);
  const color = PRISM_COLORS[mirror];
  if (u > 0.92) return void flare(solid, from.x, from.y, 26, color, 1);
  const count = stage.low ? 5 : 9;
  for (let i = 0; i < count; i++) {
    const k = (u * 2.6 + i / count) % 1,
      a = (i / count) * TAU + k * 2.2,
      far = 62 * (1 - smooth(k));
    star(
      solid,
      from.x + Math.cos(a) * far,
      from.y + Math.sin(a) * far * 0.85,
      5 + 5 * k,
      {
        color,
        alpha: smooth(k * 4) * smooth((1 - k) * 5) * (0.5 + 0.5 * u),
        turn: a,
      },
    );
  }
  flare(solid, from.x, from.y, 8 + 15 * u, color, smooth(u * 3), u * 1.5);
}
export function drawLance(
  stage: Stage,
  hit: Landing<{ glass: Throw[]; prism: Throw[] }>,
) {
  const { cast, age, kept } = hit,
    mirror = mirrorAt(stage, cast),
    colors = colorsOf(mirror),
    seed = cast.id * 19,
    out = smooth((age - STANDS) / (GONE - STANDS)),
    lane = { ...cast, radius: PRISMATAIL.lance.width };
  if (age < GONE) {
    // Each color draws in to a thread as the light between them goes.
    const n = colors.length,
      half = mix(1, 0.1, out) / n,
      alpha = 0.92 * (1 - out ** 2);
    for (const [i, color] of colors.entries()) {
      const middle = ((i + 0.5) / n) * 2 - 1;
      stripe(
        stage,
        lane,
        middle - half,
        middle + half,
        lit(color, 0.35 * (1 - smooth(age / 0.2))),
        alpha,
      );
    }
    const core = 0.62 * (1 - smooth(age / (GONE * 0.72)));
    if (core > 0.01) {
      stripe(stage, lane, -core, core, GLASS.sun[2], 0.7);
      stripe(stage, lane, -core * 0.72, core * 0.72, GLASS.white, 1);
    }
    // Facets of light run down it.
    const glints = stage.low ? 3 : 7;
    for (let i = 0; i < glints; i++) {
      const k = (hash(seed + i) + age * 1.6) % 1,
        side = (hash(seed + i + 20) - 0.5) * 34;
      star(
        stage.fx.floorSolid,
        mix(cast.x, cast.tx, k) + side * 0.3,
        mix(cast.y, cast.ty, k) + side,
        15 * (1 - out),
        { color: GLASS.white, alpha: 1 - out, turn: k * 3 },
      );
    }
    if (mirror >= 0)
      flare(
        stage.fx.solid,
        cast.x,
        cast.y - MIRROR_UP,
        44 * (1 - out),
        PRISM_COLORS[mirror],
        1 - out,
        0.4 * age,
      );
  }
  // What it met breaks out in crystal, and falls in splinters.
  const left = leftOf(age, Math.min(0.75, clearsAt(hit, stage.state))),
    { tx, ty } = cast;
  if (mirror < 0)
    spendPrism(stage, cast, age, {
      holds: GONE,
      left,
      shards: (kept.prism ??= prismShards(stage, cast, seed)),
    });
  kept.glass ??= breaks(stage, tx, ty, 14, 9, seed);
  drawTeeth(stage, tx, ty + 8, age, {
    scale: 0.72,
    tint: blend(colors[2], GLASS.white, 0.35),
    left,
    seed,
  });
  drawSplinters(stage, kept.glass, age, { colors, left, size: 0.62 });
}
