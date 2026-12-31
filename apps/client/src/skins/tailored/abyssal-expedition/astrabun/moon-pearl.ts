import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stood } from "../../alma-mexicana/held";
import { clothFill } from "../../fabric";
import { softLight } from "../../neon-campus/props/soft-light";
import { MALLET } from "../../stars-stripes/props/mallet-paw";
import type { Kit } from "../../types";
import { DUSK, GOLD, INK, PEARL } from "./cloth";

const R = 11.4;
/** A mallet with a moon pearl for its head, held in a gold hoop. */
export const moonPearl = (dir: RedesignView, k: Kit) =>
  stood(MALLET[dir], (long) => {
    const y = -long + 4,
      neck = y + R + 3;
    return (
      softLight(k, [0, y, 25], PEARL) +
      line(`M0 0V${neck}`, INK, 8) +
      line(`M0 0V${neck}`, DUSK.base, 5) +
      line(`M-1.2 -2V${neck + 2}`, DUSK.light, 1.2, 0.8) +
      line(`M0 -.6V-4`, INK, 9.4) +
      line(`M0 -.6V-4`, GOLD.base, 6.2) +
      dot(0, y, R + 5, R + 5, INK) +
      dot(
        0,
        y,
        R + 3.2,
        R + 3.2,
        clothFill(k, "hoop", GOLD, [-12, y - 12, 12, y + 12]),
      ) +
      dot(0, y, R + 0.8, R + 0.8, INK) +
      dot(
        0,
        y,
        R - 0.8,
        R - 0.8,
        k.radial(
          "pearl",
          [-3, y - 4, R + 5],
          [
            [0, "#ffffff"],
            [0.45, PEARL],
            [1, "#e2b0c8"],
          ],
        ),
      ) +
      // The moon's own seas, very pale.
      flat(
        `M2 ${y - 5}Q7 ${y - 5} 7 ${y}Q4 ${y + 2} 2 ${y - 1}ZM-4 ${y + 3}Q0 ${y + 2} 1 ${y + 6}Q-3 ${y + 8} -5 ${y + 6}Z`,
        "#d9a86a",
        0.4,
      ) +
      line(`M-6.6 ${y - 2}Q-5.4 ${y - 7} -1 ${y - 7.6}`, "#ffffff", 2, 0.95) +
      path(
        `M-6 ${neck - 1}H6L4.4 ${neck + 6}H-4.4Z`,
        GOLD.base,
        ' stroke-width="1.8"',
      )
    );
  });
