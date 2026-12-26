import type { Ability } from "@arena/shared";
import type { Fx } from "../fx-engine";
import type { Pt } from "../ultimate-fx/solids";
import { floorLane } from "./floor-lane";

/**
 * The warning a beam gives: the lane it will hit, its true width and length,
 * the way the server sees it. `k` 0 to 1 as it is about to fire; inked in
 * `edge`, lined in `rim`.
 */
export function lane(
  fx: Fx,
  a: Ability,
  from: Pt,
  to: Pt,
  color: number,
  shown: number,
  k: number,
  tones: { edge: number; rim: number },
) {
  fx.essential(() =>
    floorLane(
      fx,
      {
        from,
        to,
        width: a.radius * 2,
        color,
        ink: tones.edge,
        rim: tones.rim,
      },
      (0.1 + 0.14 * k) * shown,
      (0.7 + 0.3 * k) * shown,
    ),
  );
}
