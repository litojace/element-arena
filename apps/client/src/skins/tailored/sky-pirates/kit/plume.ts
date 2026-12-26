import {
  group,
  line,
  smooth,
  tufted,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

export interface Plumage {
  lit: string;
  mid: string;
  deep: string;
}
const QUILL = "#fffdf4";
type Spine = readonly (readonly [number, number, number])[];
/**
 * An ostrich plume along its spine, from where it is pinned to its curled tip:
 * locks of down on both sides of a pale quill.
 */
export const plume = (
  k: Kit,
  name: string,
  spine: Spine,
  { lit, mid, deep }: Plumage,
  locks = 7,
) => {
  const { shape } = tufted(spine, locks, 0.3),
    quill = spine.map(([x, y]): Pt => [x, y]);
  const [x0, y0] = spine[0],
    [x1, y1] = spine[spine.length - 1];
  return (
    k.form(
      shape,
      k.linear(
        name,
        [x0, y0, x1, y1],
        [
          [0, deep],
          [0.4, mid],
          [1, lit],
        ],
      ),
      group(line(smooth(quill, false), deep, 5, 0.35), "translate(1.4 2.6)") +
        quill
          .slice(1, -1)
          .map(([x, y], i) => {
            const half = spine[i + 1][2] * 0.8;
            return line(
              `M${x} ${y}q${(half * 0.5).toFixed(1)} ${(-half * 0.3).toFixed(1)} ${half.toFixed(1)} ${(-half * 0.9).toFixed(1)}M${x} ${y}q${(half * 0.3).toFixed(1)} ${(half * 0.4).toFixed(1)} ${(half * 0.4).toFixed(1)} ${half.toFixed(1)}`,
              deep,
              1.1,
              0.55,
            );
          })
          .join(""),
    ) + line(smooth(quill.slice(0, -1), false), QUILL, 1.6)
  );
};
