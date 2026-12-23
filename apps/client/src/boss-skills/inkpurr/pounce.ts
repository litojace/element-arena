// The Ascendant's Shade Pounce: a shadow spreads where it will come down, and
// a cat's weight of ink bursts there.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, mix, smooth } from "../kit/motion";
import { type Stage, UNDER_PIECES } from "../kit/stage";
import { big, drawDrops, drawPool, drawRound, throwDrops } from "./ink";

export const POUNCE_LIFE = 1.4;
/** How far the splash reaches as painted (px), and when each picture shows (s). */
const REACH = 100;
const SHOWS = [0, 0.05, 0.13, 0.26, 0.5];

export function pounceWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - 1,
    u = clamp((stage.time - start) / Math.max(0.1, w.at - start));
  drawPool(
    stage,
    w.x,
    w.y + 8,
    mix(0.2, 0.95, u ** 1.5),
    0.75 * smooth(u * 4),
    w.id,
    UNDER_PIECES,
  );
}
export function drawPounce(
  stage: Stage,
  hit: Landing<{ drops: ReturnType<typeof throwDrops> }>,
) {
  const { cast, age } = hit;
  let i = SHOWS.length - 1;
  while (i > 0 && age < SHOWS[i]) i--;
  drawRound(stage, cast.x, cast.y, cast.radius, age, 0.5);
  stage.put(`splat-${i}`, cast.x, cast.y + 10, 0, {
    // Its round shows all that it hits (drawRound).
    scale: (cast.radius / REACH) * big(stage),
    alpha:
      smooth(age / 0.03) *
      leftOf(age, Math.min(0.75, clearsAt(hit, stage.state))),
  });
  hit.kept.drops ??= throwDrops(
    cast.x,
    cast.y + 10,
    50,
    stage.low ? 5 : 12,
    1.15,
    cast.id,
  );
  drawDrops(stage, hit.kept.drops, age);
}
