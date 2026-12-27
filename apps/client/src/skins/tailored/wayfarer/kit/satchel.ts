import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { stitches } from "../../folds";
import type { Kit } from "../../types";
import { BRASS, LEATHER, LEATHER_DARK, THREAD } from "./cloth";

/**
 * A leather satchel hung from its strap at (0, 0), the middle of its top: a
 * deep flap over a round-cornered bag, closed by one strap and a buckle.
 */
export interface Satchel {
  at: Pt;
  size?: number;
  /** How much of its width is seen: less than 1 where it turns away. */
  wide?: number;
  /** How it hangs, in degrees. */
  lean?: number;
  /** Looks out from under the flap, behind it. */
  inside?: string;
}
const bag = (k: Kit, name: string) =>
  k.form(
    "M-12 0H12Q14.6 9 13 17.4Q12 20.4 8 20.6Q0 21.4 -8 20.6Q-12 20.4 -13 17.4Q-14.6 9 -12 0Z",
    clothFill(k, `${name}b`, LEATHER_DARK, [-12, 2, 12, 20]),
    flat("M-16 8H16V14H-16Z", LEATHER_DARK.deep, 0.5) +
      stitches(
        "M-11 16.4Q-10.6 18.6 -8 18.8Q0 19.6 8 18.8Q10.6 18.6 11 16.4",
        THREAD,
        0.8,
        1.7,
      ),
  ) +
  k.form(
    "M-13.4 -1.6Q0 -3.6 13.4 -1.6Q14.8 5 13.4 9.6Q8 13.6 0 13.8Q-8 13.6 -13.4 9.6Q-14.8 5 -13.4 -1.6Z",
    clothFill(k, `${name}f`, LEATHER, [-13, -2, 12, 14]),
    stitches(
      "M-11.6 1V8.4Q-7 11.6 0 11.8Q7 11.6 11.6 8.4V1",
      THREAD,
      0.8,
      1.7,
    ) + line("M-10 .4Q0 -1.2 9 .2", LEATHER.light, 1.5, 0.8),
  ) +
  path(
    "M-2.4 5H2.4V15.4Q0 17.6 -2.4 15.4Z",
    LEATHER_DARK.base,
    ' stroke-width="1.3"',
  ) +
  path("M-3.4 9H3.4V13.4H-3.4Z", BRASS.base, ' stroke-width="1.3"') +
  dot(0, 11.2, 1.1, 1.1, LEATHER_DARK.deep);
export const satchel = (
  k: Kit,
  { at: [x, y], size = 1, wide = 1, lean = 0, inside = "" }: Satchel,
  name = "bag",
) =>
  group(
    inside + bag(k, name),
    `translate(${x} ${y}) rotate(${lean}) scale(${(size * wide).toFixed(3)} ${size})`,
  );
/** Its strap, along a path. */
export const strap = (run: string, ink: string, width = 4) =>
  line(run, ink, width + 2.6) +
  line(run, LEATHER_DARK.base, width) +
  line(run, LEATHER.base, width - 1.8);
