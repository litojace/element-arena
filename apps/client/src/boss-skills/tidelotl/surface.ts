// Dive & Surface, Tidelotl's signature: the water darkens and boils where it
// will come up, then one column of water with the boss rising inside, that
// opens as it falls. Its foot is as wide as the circle that hits.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import { drawPearls, foamRing, shadowBelow, throwPearls } from "./water";

export const SURFACE_LIFE = AFTERMATH;
interface Risen {
  pearls: Throw[];
}
/** The column's reach at its foot in its pictures (px): the hit's radius. */
const FOOT = 92;
/** How long the water stands (s), and the moments its pictures show. */
const STANDS = 1.1,
  MOMENTS = [0.06, 0.13, 0.22, 0.32, 0.44, 0.56, 0.7, 0.85];
/** On Low it is over by this share of its life, before its widest pictures. */
const FEW = { until: 0.5, tall: 0.94 };

/** Once it stops following: something large comes up under the water. */
export function surfaceWarning(stage: Stage, w: RaidWarning) {
  const locked = w.lockAt ?? w.at - 0.7;
  if (stage.time < locked) return;
  const u = clamp((stage.time - locked) / Math.max(0.1, w.at - locked));
  shadowBelow(stage, w.x, w.y, w.radius * (0.35 + 0.5 * u), smooth(u * 1.6));
  // It boils, harder as it nears.
  const g = stage.fx.floorSolid,
    boil = stage.low ? 9 : 20;
  for (let i = 0; i < boil; i++) {
    const s = w.id * 3 + i * 7,
      life = (u * 2.6 + hash(s)) % 1,
      a = hash(s + 1) * TAU,
      r = w.radius * 0.72 * Math.sqrt(hash(s + 2)) * (0.5 + 0.5 * u),
      size = (2.5 + 6 * hash(s + 3)) * Math.sin(life * Math.PI) * (0.4 + u);
    g.fillStyle(0x2b8fa8, 0.7).fillCircle(
      w.x + Math.cos(a) * r,
      w.y + Math.sin(a) * r + 1.5,
      size,
    );
    g.fillStyle(0xf2ffff, 0.9).fillCircle(
      w.x + Math.cos(a) * r,
      w.y + Math.sin(a) * r,
      size * 0.72,
    );
  }
}

/** The picture for this share of the water's life. */
const momentOf = (moments: readonly number[], u: number) => {
  let i = 0;
  while (i < moments.length - 1 && u > (moments[i] + moments[i + 1]) / 2) i++;
  return i;
};

export function drawSurfacing(stage: Stage, hit: Landing<Risen>) {
  const { cast, age, kept } = hit,
    { x, y, radius } = cast,
    left = leftOf(age, clearsAt(hit, stage.state)),
    seed = cast.id * 17,
    { fx, low } = stage,
    dry = (stage.state.raid!.islands ?? []).some(
      (i) => !i.sunk && !i.gone && Math.hypot(x - i.x, y - i.y) < i.radius,
    ),
    u = age / STANDS,
    n = MOMENTS.length,
    { until, tall } = low ? FEW : { until: 1, tall: 1 };
  if (u < until) {
    const i = momentOf(MOMENTS, u),
      // Between two pictures it goes on opening, so it never stands still.
      drift = 1 + (u - MOMENTS[i]) * 0.28,
      look = {
        scale: (radius / FOOT) * drift,
        tall,
        alpha: smooth((until - u) / 0.16) * left,
      };
    // In two halves: the boss comes up between them.
    stage.put(`column-${i}`, x, y, 0, {
      ...look,
      depth: stage.behindBoss(),
    });
    stage.put(`column-${n + i}`, x, y, 0, {
      ...look,
      depth: stage.beforeBoss(),
    });
  }
  // Light through the water as it opens.
  const light = smooth(age / 0.05) * (1 - clamp(age / 0.4)) ** 2;
  if (light > 0.02 && !low)
    stage.glow(x, y, radius * 0.8, 0x8ff0ff, 0.55 * light, true);
  if (!dry) {
    // Two rings of foam: one stays at the edge of the hit, one goes in.
    const gone = (age - 0.25) / (SURFACE_LIFE - 0.25);
    foamRing(
      stage,
      x,
      y,
      radius - 5,
      10,
      smooth(age / 0.1) * smooth((1 - gone) / 0.6) * left,
      clamp(gone * 1.3),
      seed,
    );
    if (fx.lavish)
      foamRing(
        stage,
        x,
        y,
        radius * (0.45 + 0.2 * clamp(gone)),
        6,
        smooth((age - 0.45) / 0.3) * smooth((1 - gone) / 0.5) * 0.8 * left,
        clamp(gone * 1.5),
        seed + 50,
      );
  }
  kept.pearls ??= throwPearls(x, y, radius * 0.75, low ? 4 : 5, seed);
  drawPearls(stage, kept.pearls, age - 0.1);
}
