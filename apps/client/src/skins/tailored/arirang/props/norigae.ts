import { dot, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** A norigae, hung from a jacket's ribbon: a jade ring, a knot, a long tassel. */
export const norigae = (
  k: Kit,
  [x, y]: Pt,
  {
    ink,
    silk,
  }: { ink: string; silk: { lit: string; base: string; deep: string } },
) =>
  line(`M${x} ${y}V${y + 4}`, silk.base, 1.8) +
  dot(x, y + 7.4, 4.5, 4.5, ink) +
  dot(x, y + 7.4, 3.3, 3.3, "#a9f0d2") +
  dot(x, y + 7.4, 1.4, 1.4, "#3c9c80") +
  dot(x - 1.1, y + 6.2, 1, 0.8, "#ffffff") +
  path(
    `M${x - 1.8} ${y + 11.4}Q${x - 3.8} ${y + 17} ${x - 3.4} ${y + 25}Q${x} ${y + 26.6} ${x + 3.4} ${y + 25}Q${x + 3.8} ${y + 17} ${x + 1.8} ${y + 11.4}Z`,
    k.linear(
      "norigae",
      [x - 3.4, 0, x + 3.4, 0],
      [
        [0, silk.base],
        [0.35, silk.lit],
        [1, silk.deep],
      ],
    ),
    ` stroke="${ink}" stroke-width="1.4"`,
  ) +
  line(
    `M${x - 1.2} ${y + 15}V${y + 24.6}M${x + 1.2} ${y + 15}V${y + 24.6}`,
    silk.deep,
    0.8,
    0.8,
  ) +
  line(`M${x - 2.2} ${y + 13}H${x + 2.2}`, "#ffd75e", 1.5);
