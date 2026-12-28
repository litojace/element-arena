// What leaves it for the air: embers while it is beside itself, smoke where
// its fire has gone low.
import { lerp, smooth } from "../kit/color";
import { risen, type Riser } from "../kit/riser";
import type { LumiStage } from "../lumiwick/skeleton";
import { hungAt } from "./hanging";
import { FALLEN } from "./heap";
import { SIZE } from "./shape";
import { EMBERS, SMOKES } from "./temper";

function lay(
  { P, upright, place }: LumiStage,
  from: Riser[],
  strong: number,
  about: { x: number; y: number },
) {
  for (const riser of from) {
    const at = risen(riser, P.clock);
    if (at)
      place(
        riser.key,
        riser.piece,
        upright,
        about.x + riser.from.x + at.x,
        about.y + riser.from.y + at.y,
        0,
        at.alpha * strong,
        at.size,
        at.size,
        riser.glow,
      );
  }
}
export function layEmbers(stage: LumiStage) {
  const { P, phase, live } = stage;
  if (phase === 3 && P.stir && P.dim < 0.05)
    lay(stage, EMBERS, live * (P.turned ?? 1), { x: 0, y: 0 });
}
/** Behind its paper; in its heap, over the brazier that lies beside it. */
export function laySmoke(stage: LumiStage) {
  const { P } = stage,
    smoking = smooth(0.2, 0.5, P.dim);
  if (!smoking) return;
  const { rim } = hungAt(stage);
  lay(stage, P.stir ? SMOKES : SMOKES.slice(0, 1), smoking, {
    x: lerp(rim.x, FALLEN.x * SIZE, P.crumple),
    y: rim.y,
  });
}
