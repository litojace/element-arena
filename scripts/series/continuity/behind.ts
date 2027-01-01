/** Who stands behind something nearer in the picture, told by where the film
 *  puts them: whose face a look at the pictures should then find
 *  (covered-faces.ts). It leaves out most frames, so that look is short. */
import { acrossPicture, type View } from "./holes";
import type { Standing } from "./jumps";
import { sizeOf } from "./sizes";

/** So much of its width behind another, and its face may be too. */
const BEHIND = 0.4,
  /** What is this much larger or more, of its own size, may stand before it. */
  AS_NEAR = 0.97;

export function behindIn(
  staged: readonly Standing[],
  view: View,
  faces: ReadonlySet<string>,
): string[] {
  const seen = staged.flatMap(({ who, at }) => {
    const across = at && acrossPicture(at, sizeOf(who), view),
      lands = at && view.lands(at);
    return across && lands ? [{ who, ...across, size: lands.size }] : [];
  });
  return seen
    .filter(({ who }) => faces.has(who))
    .filter(({ who, from, to, size }) =>
      seen.some(
        (it) =>
          it.who !== who &&
          it.size >= AS_NEAR * size &&
          Math.min(to, it.to) - Math.max(from, it.from) > BEHIND * (to - from),
      ),
    )
    .map(({ who }) => who);
}
