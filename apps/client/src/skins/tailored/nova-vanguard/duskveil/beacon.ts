import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { hexagon } from "../kit/crystal";
import { ECHO, INK, LILAC, SILVER } from "./cloth";

/** The beacon where its lantern hangs: a mint light in a silver hexagon cage. */
export const beacon = (k: Kit) =>
  group(
    airLight(
      0,
      20,
      28,
      k.radial(
        "air",
        [0, 20, 28],
        [
          [0.3, ECHO, 0.55],
          [1, ECHO, 0],
        ],
      ),
    ) +
      line("M0 -3V6", INK, 4.6) +
      line("M0 -3V6", SILVER.mid, 2.4) +
      group(
        path(hexagon(16.4), SILVER.mid, ' stroke-width="2"') +
          line(hexagon(14.8), SILVER.lit, 1, 0.9) +
          lit(
            flat(
              hexagon(12.4),
              k.radial(
                "core",
                [-2, -2, 13],
                [
                  [0, "#ffffff"],
                  [0.45, "#c8fff2"],
                  [1, "#46d8c0"],
                ],
              ),
            ) + line(hexagon(7), "#ffffff", 1.4, 0.9),
            ECHO,
          ) +
          line(
            "M-10.8 -6.2L10.8 6.2M10.8 -6.2L-10.8 6.2M0 -12.4V12.4",
            SILVER.deep,
            1.7,
          ) +
          dot(0, 0, 4, 4, INK) +
          dot(0, 0, 2.6, 2.6, LILAC.light),
        "translate(0 21)",
      ) +
      path("M-6 3H6L8 8H-8Z", SILVER.mid, ' stroke-width="1.8"') +
      path("M-6 35H6L3 41Q0 43 -3 41Z", SILVER.mid, ' stroke-width="1.8"'),
    "translate(179 98)",
  );
