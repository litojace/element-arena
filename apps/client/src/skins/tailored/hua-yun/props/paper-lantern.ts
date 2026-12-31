import {
  airLight,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";

/**
 * A round red lantern: thin bamboo hoops lying in rings under the silk, gilt
 * caps, a tassel; lit from inside. (A Hội An one has upright ribs:
 * props/silk-lantern.ts.)
 */
export interface PaperLantern {
  /** The end of what it hangs from, and the cord down to its cap. */
  from: Pt;
  cord: number;
  size?: number;
  ink: string;
}
const RED = { lit: "#ff9a4a", base: "#e5342a", deep: "#9c1420" },
  GOLD = { lit: "#ffeaa0", base: "#f2b53a" };
const cap = (y: number, ink: string) =>
  path(
    `M-5.4 ${y}H5.4L4.8 ${y + 3}H-4.8Z`,
    GOLD.base,
    ` stroke="${ink}" stroke-width="1.4"`,
  ) + line(`M-4 ${y + 1.1}H2`, GOLD.lit, 0.9);
export const paperLantern = (
  k: Kit,
  name: string,
  { from: [x, y], cord, size = 1, ink }: PaperLantern,
) =>
  group(
    airLight(
      0,
      11,
      19,
      k.radial(
        `${name}air`,
        [0, 11, 19],
        [
          [0.45, "#ffcf6a", 0.5],
          [1, "#ffb84a", 0],
        ],
      ),
    ) +
      line(`M0 ${-cord}V1`, ink, 1.6) +
      lit(
        k.form(
          "M-4.6 2.6Q-12.4 4.4 -12.4 11Q-12.4 17.6 -4.6 19.4H4.6Q12.4 17.6 12.4 11Q12.4 4.4 4.6 2.6Z",
          k.radial(
            name,
            [0, 12, 13],
            [
              [0, "#fff3b4"],
              [0.34, RED.lit],
              [0.76, RED.base],
              [1, RED.deep],
            ],
          ),
          line(
            "M-11 6.6Q0 9.4 11 6.6M-12.4 11Q0 14.4 12.4 11M-11 15.4Q0 18.6 11 15.4",
            RED.deep,
            1.1,
            0.8,
          ) + flat("M-8.4 6Q-10.6 8.4 -10 12Q-7.6 10 -6.4 5.4Z", "#fff", 0.55),
        ),
        "#ffc45a",
      ) +
      cap(0, ink) +
      cap(18.8, ink) +
      path(
        "M-1.6 23.4H1.6L3 31.6Q0 32.8 -3 31.6Z",
        GOLD.base,
        ` stroke="${ink}" stroke-width="1.3"`,
      ),
    `translate(${x.toFixed(1)} ${(y + cord * size).toFixed(1)}) scale(${size})`,
  );
