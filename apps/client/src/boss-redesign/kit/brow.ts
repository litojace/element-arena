// A thin painted brow, thickest a third of the way out.
import { line, through, type Ctx } from "./brush";
import { alpha, clamp } from "./color";
import type { Placed } from "./on-skin";

/** `up` lifts it, `frown` brings its inner end down, `arch` is its bend. */
export interface Brow {
  up: number;
  frown: number;
  arch?: number;
}
/** `on` is the point u along it, -1 its inner end, that far above its place. */
export function paintBrow(
  ctx: Ctx,
  on: (u: number, up: number) => Placed,
  { up, frown, arch = 3.4 }: Brow,
  ink: string,
  fine = 1,
) {
  const at = Array.from({ length: 13 }, (_, i) => {
    const u = i / 6 - 1;
    return on(u, up + arch * (1 - u * u) - 1.6 * u - frown * (1 - u) * 0.6);
  }).filter((p) => p.facing > 0.04);
  for (let i = 1; i < at.length; i++)
    line(
      ctx,
      through([at[i - 1], at[i]]),
      alpha(ink, 1),
      (1.3 + 2 * Math.sin(clamp(i / 12) * Math.PI) ** 0.7) * fine,
    );
}
