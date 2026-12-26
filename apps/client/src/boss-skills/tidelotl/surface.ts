// Dive & Surface, Tidelotl's signature: the water darkens and boils where it
// will come up, then one column of water with the boss rising inside, that
// opens as it falls. Its foot is as wide as the circle that hits.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import {
  boil,
  drawPearls,
  foamRing,
  momentOf,
  onIsland,
  shadowBelow,
  throwPearls,
} from "./water";

export const SURFACE_LIFE = AFTERMATH;
interface Risen {
  pearls: Throw[];
}
/** The column's reach at its foot in its pictures (px): the hit's radius. */
const FOOT = 92;
/** How long the water stands (s), and the moments its pictures show. */
const STANDS = 1.1,
  MOMENTS = [0.06, 0.13, 0.22, 0.32, 0.44, 0.56, 0.7, 0.85];
/**
 * On Low its widest pictures are too much for an old phone: the last one before
 * them (`opens`) sinks back instead, over the end of its life.
 */
const FEW = { opens: 0.43, until: 0.68, over: 0.36, tall: 0.9, sunk: 0.4 };

/** Once it stops following: something large comes up under the water. */
export function surfaceWarning(stage: Stage, w: RaidWarning) {
  const locked = w.lockAt ?? w.at - 0.7;
  if (stage.time < locked) return;
  const u = clamp((stage.time - locked) / Math.max(0.1, w.at - locked));
  shadowBelow(stage, w.x, w.y, w.radius * (0.35 + 0.5 * u), smooth(u * 1.6));
  boil(stage, w.x, w.y, w.radius * 0.72, u, w.id * 3);
}

export function drawSurfacing(stage: Stage, hit: Landing<Risen>) {
  const { cast, age, kept } = hit,
    { x, y, radius } = cast,
    left = leftOf(age, clearsAt(hit, stage.state)),
    seed = cast.id * 17,
    { fx, low } = stage,
    dry = onIsland(stage, x, y),
    u = age / STANDS,
    n = MOMENTS.length,
    until = low ? FEW.until : 1;
  if (u < until) {
    const opened = low ? Math.min(u, FEW.opens) : u,
      i = momentOf(MOMENTS, opened),
      // Between two pictures it goes on opening, so it never stands still.
      drift = 1 + (opened - MOMENTS[i]) * 0.28,
      stands = smooth((until - u) / (low ? FEW.over : 0.16)),
      look = {
        scale: (radius / FOOT) * drift,
        tall: low ? FEW.tall * mix(FEW.sunk, 1, stands) : 1,
        // It is lower before it is thinner.
        alpha: (low ? clamp(stands * 1.6) : stands) * left,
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
