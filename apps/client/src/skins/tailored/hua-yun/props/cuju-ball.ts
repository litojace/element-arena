import {
  flat,
  group,
  line,
  oval,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * The Song ball for cuju: twelve pieces of dressed leather sewn over a
 * bladder, their seams hidden. Drawn round its middle.
 */
const FIVE = "M0 -4.4L4.2 -1.4L2.6 3.6H-2.6L-4.2 -1.4Z";
const SEAMS =
  "M0 -4.4V-9.6M4.2 -1.4L9.2 -3M2.6 3.6L5.6 7.8M-2.6 3.6L-5.6 7.8M-4.2 -1.4L-9.2 -3";
export const cujuBall = (
  k: Kit,
  { at, size = 1, ink }: { at: Pt; size?: number; ink: string },
) =>
  group(
    oval(
      0,
      0,
      9.8,
      9.8,
      k.radial(
        "cuju",
        [-3.2, -4, 15],
        [
          [0, "#ffe0ac"],
          [0.4, "#d99a55"],
          [1, "#8a4d20"],
        ],
      ),
      ` stroke="${ink}" stroke-width="2"`,
    ) +
      path(FIVE, "#a8622e", ' stroke="#5e3214" stroke-width="1.2"') +
      line(SEAMS, "#5e3214", 1.2) +
      line("M-1 -3L-2.8 -1.4", "#ffd9a0", 1, 0.8) +
      flat("M-6.6 -4.6Q-4.6 -7.6 -1.4 -8Q-4.4 -6 -5.6 -3.2Z", "#ffffff", 0.6),
    `translate(${at.join(" ")}) scale(${size})`,
  );
