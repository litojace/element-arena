/** Coilemur's tail on its way from one line to another. */
import { alongSpine } from "../../../../../apps/client/src/champion-redesign/kit";
import { mix } from "../../../engine/time";
import type { CoilTail } from "../props/coil-tail";

/** Both lines are walked in so many steps. (`k` may pass 1: it overshoots.) */
const STEPS = 10;
const TURNS = 8;
export function tailBetween(from: CoilTail, to: CoilTail, k: number): CoilTail {
  if (k <= 0) return from;
  if (k === 1) return to;
  const [a, b] = [from, to].map(({ spine }) => alongSpine(spine, STEPS));
  return {
    spine: a.map(
      (p, i) =>
        [
          mix(p.x, b[i].x, k),
          mix(p.y, b[i].y, k),
          mix(p.half, b[i].half, k),
        ] as const,
    ),
    turns: Math.round(
      mix(from.turns ?? TURNS, to.turns ?? TURNS, Math.min(1, k)),
    ),
  };
}
