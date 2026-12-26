import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { stick } from "./bamboo-stick";

/**
 * A dragon-boat paddle, blade up: a wooden shaft with a cross grip and a broad
 * red blade painted with the dragon's eye, as on the boat's own bow.
 */
export interface Paddle {
  /** The tip of its blade, and the end of its shaft. */
  top: Pt;
  foot: Pt;
  ink: string;
}
const BLADE =
  "M-2.6 36Q-9.6 32 -10.4 22L-10 5Q-9.4 .4 0 0Q9.4 .4 10 5L10.4 22Q9.6 32 2.6 36Z";
export const dragonPaddle = (k: Kit, { top, foot, ink }: Paddle) => {
  const [x, y] = top,
    lean = (Math.atan2(x - foot[0], foot[1] - y) * 180) / Math.PI,
    long = Math.hypot(foot[0] - x, foot[1] - y);
  return group(
    stick([0, 30], [0, long], {
      ink,
      wide: 3.8,
      tones: ["#c98b4a", "#ffe2b0"],
    }) +
      k.form(
        BLADE,
        k.linear(
          "blade",
          [-10, 4, 11, 26],
          [
            [0, "#ff7a5c"],
            [0.4, "#dd2f2a"],
            [1, "#8c1420"],
          ],
        ),
        // Its gold edge and tip.
        `<path d="${BLADE}" fill="none" stroke="#f6c64e" stroke-width="4.6"/>` +
          // The dragon's eye: white, amber, a round pupil, one flame-shaped brow.
          flat("M-7 8.4Q-1 2.6 7 7.4Q2 7 -1 9Q-4 10.4 -7 8.4Z", "#f6c64e") +
          dot(0, 16, 6.4, 6, ink) +
          dot(0, 16, 5.2, 4.8, "#ffffff") +
          dot(0, 16.2, 3.4, 3.6, "#ffb52e") +
          dot(0, 16.2, 1.9, 2.3, ink) +
          dot(-1.3, 14.6, 1, 1, "#ffffff") +
          line("M-5.6 25.4Q-2.8 22.6 0 25.4T5.6 25.4", "#f6c64e", 1.7),
      ) +
      line(`M-6 ${long}H6`, ink, 7) +
      line(`M-6 ${long}H6`, "#c98b4a", 4.4) +
      line(`M-5.6 ${(long - 1).toFixed(1)}H4`, "#ffe2b0", 1.2, 0.9),
    `translate(${x} ${y}) rotate(${lean.toFixed(1)})`,
  );
};
