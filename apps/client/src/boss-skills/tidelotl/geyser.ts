// Geyser Line: the water boils in each ring in turn, then jets shoot up out
// of it, arc over and come down round it.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { boil, foamRing, momentOf, shadowBelow } from "./water";

export const GEYSER_LIFE = 1.3;
/** Its foot in its pictures (px), and the moments they show. */
const FOOT = 80,
  MOMENTS = [0.1, 0.19, 0.32, 0.48, 0.66, 0.84];
/** How long the water is in the air (s). */
const STANDS = 0.95;
/** How big the jets are on Low: the ring that hits keeps its size. */
const LOW_JETS = 0.82;

export function geyserWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1.5,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start));
  shadowBelow(stage, w.x, w.y, w.radius * (0.4 + 0.45 * u), smooth(u * 1.4));
  boil(stage, w.x, w.y, w.radius * 0.62, u, w.id * 3);
}
export function drawGeyser(stage: Stage, hit: Landing) {
  const { cast, age } = hit,
    { x, y, radius } = cast,
    left = leftOf(age, clearsAt(hit, stage.state)),
    u = age / STANDS;
  if (u < 1) {
    const i = momentOf(MOMENTS, u);
    stage.put(`geyser-${i}`, x, y, 0, {
      scale:
        (radius / FOOT) *
        (1 + (u - MOMENTS[i]) * 0.2) *
        (stage.low ? LOW_JETS : 1),
      alpha: smooth((1 - u) / 0.2) * left,
      flip: cast.id % 2 === 1,
    });
  }
  const light = smooth(age / 0.05) * (1 - clamp(age / 0.35)) ** 2;
  if (light > 0.02 && !stage.low)
    stage.glow(x, y, radius * 0.6, 0x8ff0ff, 0.45 * light, true);
  const gone = clamp((age - 0.35) / (GEYSER_LIFE - 0.35));
  foamRing(
    stage,
    x,
    y,
    radius - 4,
    9,
    smooth(age / 0.1) * smooth((1 - gone) / 0.6) * left,
    gone * 1.3,
    cast.id * 17,
  );
}
