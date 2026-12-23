// A crack with fire in it, in a horn or between two locks: a burnt edge, the
// heat, and a thin white heart.
import { through, line, type Ctx } from "../kit/brush";
import type { Pt } from "../kit/view";
import type { Fire } from "./palette";

export function paintFire(ctx: Ctx, points: Pt[], wide: number, fire: Fire) {
  const [edge, heat, heart] = fire,
    crack = through(points);
  line(ctx, crack, edge, 4.6 * wide);
  line(ctx, crack, heat, 3 * wide);
  line(ctx, crack, heart, 1.2 * wide);
}
