// The Ascendant's Nightfall: the night itself, ragged and full of stars,
// closes in from the edges and falls on the whole yard at once. Only the
// pools that hold the moon, and the reach of a lit lantern, stay light.
import {
  lanternRadius,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { closeIn } from "../kit/edges";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, smooth } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { drawMoon } from "./ink";
import { INK } from "./palette";

export const NIGHT_LIFE = 1.1;
/** A stretch of the night's edge as painted (px). */
const EDGE = { long: 320, deep: 60 };
/** Over the dark it lights (fx.floorSolid). */
const ON_TOP = 0.281;
/** The moon's own size in its picture (px across half). */
const MOON = 31;

/** The night's ragged edge, `inset` px in: it parts round whatever is lit. */
function edge(
  stage: Stage,
  inset: number,
  alpha: number,
  lit: readonly { x: number; y: number; radius: number }[],
) {
  if (alpha > 0.01)
    closeIn(stage, inset, inset, {
      ...EDGE,
      name: (_, i) => `night-${i % 2}`,
      look: {
        tall: stage.low ? 0.32 : 0.64,
        alpha,
        depth: LYING + 0.003,
        clear: true,
      },
      skip: (x, y, across, down) =>
        lit.some(
          (l) =>
            Math.abs(l.x - x) < l.radius + across &&
            Math.abs(l.y - y) < l.radius + down * 0.6,
        ),
    });
}
export function nightWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.7,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start)),
    pools = w.pools ?? [];
  // As far in as the warning's own dark has come.
  edge(stage, 20 + u * 150, 0.95 * smooth(u * 6), pools);
  for (const p of pools)
    drawMoon(
      stage,
      p.x,
      p.y + p.radius * 0.42,
      (p.radius * 0.4) / MOON,
      smooth((u - 0.3) / 0.4),
      0.9 * smooth(u * 4),
    );
}
/** The stars in it, the same ones every time, each with its own twinkle. */
function stars(stage: Stage, alpha: number) {
  const g = stage.fx.floorSolid,
    count = stage.low ? 40 : 110;
  for (let i = 0; i < count; i++) {
    const x = 50 + 1500 * hash(i * 3 + 1),
      y = 50 + 800 * hash(i * 3 + 2);
    if (!stage.sees(x, y, 4)) continue;
    const shine = 0.6 + 0.4 * Math.sin(stage.time * 5 + i * 1.7),
      size = 1.6 + 3 * hash(i * 3) ** 3;
    g.fillStyle(i % 4 ? INK.gloss : INK.moon, alpha * shine).fillCircle(
      x,
      y,
      size,
    );
  }
}
/** Light on the floor to the edge of where one is safe, brighter inward. */
function light(
  g: Stage["fx"]["floorSolid"],
  { x, y, radius }: { x: number; y: number; radius: number },
  color: number,
  dark: number,
) {
  for (const [size, alpha] of [
    [1, 0.2],
    [0.86, 0.18],
    [0.7, 0.2],
  ])
    g.fillStyle(color, alpha * dark).fillCircle(x, y, radius * size);
}
/** Falls on the whole yard at once, holds a beat, then lifts. */
export function drawNight(stage: Stage, { age, warning }: Landing) {
  const { lanterns = [], trait } = stage.state.raid!,
    radius = lanternRadius(trait),
    lamps = lanterns.filter((l) => l.lit).map(({ x, y }) => ({ x, y, radius }));
  const dark = smooth(age / 0.07) * (1 - smooth((age - 0.4) / 0.65)),
    pools = warning?.pools ?? [],
    g = stage.fx.floorSolid;
  edge(stage, 170 + 120 * easeOut(age / 0.2), 1 - smooth(age / 0.16), [
    ...pools,
    ...lamps,
  ]);
  g.fillStyle(INK.body[0], 0.8 * dark).fillRect(36, 36, 1600 - 72, 900 - 72);
  stars(stage, 0.95 * dark);
  // What was safe is light: round each lantern, and where the moon lies whole.
  for (const lamp of lamps) light(g, lamp, INK.lamplight, dark);
  for (const p of pools) {
    light(g, p, INK.moonlight, dark);
    drawMoon(stage, p.x, p.y, (p.radius * 0.6) / MOON, 1, dark, ON_TOP);
  }
}
