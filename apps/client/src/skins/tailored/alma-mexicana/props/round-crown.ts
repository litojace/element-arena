import { group } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";

/** Something standing on a band round the head: where (-1 to 1 across), how big. */
export interface Standing {
  art: string;
  u: number;
  size?: number;
}
/** Each drawn upright from (0, 0), leaning out from the middle of the head. */
export const standingRound = (
  dir: RedesignView,
  ring: TiltedRing,
  things: readonly Standing[],
  lean = 26,
) => {
  const run = ringEdges(ring, dir)(0.2),
    last = run.length - 1;
  return things
    .map(({ art, u, size = 1 }) => {
      const at = ((u + 1) / 2) * last,
        i = Math.min(last - 1, Math.floor(at)),
        t = at - i,
        [ax, ay] = run[i],
        [bx, by] = run[i + 1];
      // Toward the ends it is seen turned away.
      const narrow = Math.sqrt(1 - (u * 0.75) ** 2);
      return group(
        art,
        `translate(${(ax + (bx - ax) * t).toFixed(1)} ${(ay + (by - ay) * t).toFixed(1)}) rotate(${(u * lean).toFixed(1)}) scale(${(size * narrow).toFixed(2)} ${size})`,
      );
    })
    .join("");
};
