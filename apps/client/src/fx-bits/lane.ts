import type { Ability } from "@arena/shared";
import type { Fx } from "../fx-engine";
import type { Pt } from "../ultimate-fx/solids";

/**
 * The lane a beam hits: its true width and length, the way the server sees
 * it. `k` 0 to 1 as it is about to fire; inked in `edge`, lined in `rim`.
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
  const dir = Math.atan2(to.y - from.y, to.x - from.x),
    nx = -Math.sin(dir) * a.radius,
    ny = Math.cos(dir) * a.radius,
    g = fx.floorSolid;
  fx.essential(() => {
    g.lineStyle(a.radius * 2, color, (0.1 + 0.14 * k) * shown).lineBetween(
      from.x,
      from.y,
      to.x,
      to.y,
    );
    for (const [w, c, alpha] of [
      [5, tones.edge, 0.4 + 0.25 * k],
      [2.2, tones.rim, 0.6 + 0.4 * k],
    ])
      for (const side of [-1, 1])
        g.lineStyle(w, c, alpha * shown).lineBetween(
          from.x + nx * side,
          from.y + ny * side,
          to.x + nx * side,
          to.y + ny * side,
        );
  });
}
