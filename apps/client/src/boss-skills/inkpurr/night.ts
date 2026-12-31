// The Ascendant's Nightfall: the night itself, ragged and full of stars,
// closes in from the edges and falls on the whole yard at once. Only the
// pools that hold the moon, and the reach of a lit lantern, stay light.
import {
  lanternRadius,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { stillWarned } from "../kit/aftermath";
import { closeIn } from "../kit/edges";
import type { Landing } from "../kit/landings";
import { clamp, hash, smooth } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { drawBand } from "../kit/band";
import { fillOval } from "../kit/plain";
import { dot } from "../kit/round";
import { drawMoon } from "./ink";
import { INK } from "./palette";

export const NIGHT_LIFE = 1.1;
/** A stretch of the night's edge as painted (px). */
const EDGE = { long: 320, deep: 60 };
/** How dark the night is: the paving still shows through it. */
const DARK = 0.74;
/** Over the stars and the dark (fx.ground). */
const ON_TOP = 0.281;
/**
 * How far the light of a moonlit pool reaches in its picture, and a little more
 * (px): it stays inside the line that is drawn round the pool.
 */
const GLADE = 103;
/** The moon's own size in its picture (px across half). */
const MOON = 31;
/** Low's glade: how far its light reaches, and its moon. */
const PLAIN = { light: 0.8, moon: 0.41 };
/**
 * When the night starts to lift, and how long that takes (s). It is a layer
 * over the whole screen, so on Low it is up sooner.
 */
const LIFTS = { full: { at: 0.4, takes: 0.65 }, low: { at: 0.3, takes: 0.4 } };

/** A round that is safe. */
type Lit = { x: number; y: number; radius: number };
/** The night's ragged edge, `inset` px in: it parts round whatever is lit. */
function edge(stage: Stage, inset: number, alpha: number, lit: readonly Lit[]) {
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
  // As far in as the warning's own dark has come: held still, it would be
  // ahead of it.
  if (!stage.calm) edge(stage, 20 + u * 150, 0.95 * smooth(u * 6), pools);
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
function stars(stage: Stage, alpha: number, lit: readonly Lit[]) {
  const g = stage.fx.floorSolid,
    count = stage.low ? 24 : 80;
  for (let i = 0; i < count; i++) {
    const x = 20 + 1560 * hash(i * 3 + 1),
      y = 20 + 860 * hash(i * 3 + 2);
    if (!stage.sees(x, y, 4)) continue;
    // None where it is light.
    if (lit.some((l) => Math.hypot(l.x - x, l.y - y) < l.radius)) continue;
    const shine = 0.6 + 0.4 * Math.sin(stage.sway * 5 + i * 1.7),
      size = 1.6 + 3 * hash(i * 3) ** 3;
    dot(g, i % 4 ? INK.gloss : INK.moon, alpha * shine, { x, y, r: size });
  }
}
/** A pool of moonlight on Low: the moon in it, on light with no soft edge. */
function plainGlade(stage: Stage, p: Lit, alpha: number) {
  const wide = 2 * p.radius * PLAIN.light;
  fillOval(
    stage.fx.floorSolid.fillStyle(INK.moonlight, 0.2 * alpha),
    p.x,
    p.y,
    wide,
    wide,
    28,
  );
  // Its ripple is the light's own edge.
  drawBand(stage, p.x, p.y, wide / 2, 2, INK.moonlight, 0.35 * alpha);
  const scale = (p.radius * PLAIN.moon) / MOON;
  drawMoon(stage, p.x, p.y, scale, 1, alpha, ON_TOP);
}
/** Falls on the whole yard at once, holds a beat, then lifts. */
export function drawNight(stage: Stage, { age, cast, warning }: Landing) {
  const { lanterns = [], trait } = stage.state.raid!,
    radius = lanternRadius(trait),
    lamps = lanterns.filter((l) => l.lit).map(({ x, y }) => ({ x, y, radius })),
    pools = warning?.pools ?? [],
    lit = [...pools, ...lamps],
    lifts = stage.low ? LIFTS.low : LIFTS.full,
    dark = smooth(age / 0.07) * (1 - smooth((age - lifts.at) / lifts.takes));
  if (dark < 0.02 || stillWarned(stage.state, cast)) return;
  // It lies on the paving, wall to wall, under the lanterns' own light: that
  // shines on in it, to the edge the yard draws for it.
  stage.fx.ground.fillStyle(INK.body[0], DARK * dark).fillRect(0, 0, 1600, 900);
  stars(stage, 0.95 * dark, lit);
  for (const p of pools) {
    if (!stage.sees(p.x, p.y, p.radius)) continue;
    if (stage.low) plainGlade(stage, p, dark);
    else
      stage.put("glade-0", p.x, p.y, 0, {
        scale: p.radius / GLADE,
        alpha: dark,
        depth: ON_TOP,
      });
    // One thin line at the exact reach of what was safe.
    drawBand(stage, p.x, p.y, p.radius, 2.5, INK.moonlight, 0.9 * dark);
  }
}
