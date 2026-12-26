import { flat, line, path } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";

/**
 * A pair of hanok doors papered with hanji, lit from inside: two leaves with
 * a plain lattice of bars. Its middle is at
 * (0, 0); it is 26 wide and 19 high.
 */
const WOOD = { lit: "#e6b071", base: "#8f562d", deep: "#4d2a14" };
const W = 13,
  H = 9.5;
export const latticeWindow = (k: Kit, ink: string) => {
  const bars = [-1, 1]
    .flatMap((s) => [4.2, 8.4].map((x) => `M${s * x} ${-H}V${H}`))
    .join("");
  const across = [-5.4, 0, 5.4].map((y) => `M${-W} ${y}H${W}`).join("");
  const leaf = `M${-W} ${-H}H${W}V${H}H${-W}Z`;
  return (
    path(
      leaf,
      ink,
      ` stroke="${ink}" stroke-width="6" stroke-linejoin="round"`,
    ) +
    lit(
      flat(
        leaf,
        k.radial(
          "paper",
          [0, 1, 14],
          [
            [0, "#fffbe2"],
            [0.55, "#fff0b4"],
            [1, "#ffd277"],
          ],
        ),
      ),
      "#ffd98a",
      "pulse",
    ) +
    line(bars, WOOD.base, 1.2) +
    line(across, WOOD.base, 1.1) +
    line(leaf, WOOD.base, 3) +
    line(`M${-W - 1} ${H}V${-H - 1}H${W}`, WOOD.lit, 1) +
    line(`M0 ${-H}V${H}`, WOOD.deep, 1.7) +
    // The two iron rings that pull the leaves open.
    line("M-2.6 0.4a1.3 1.3 0 1 0 0.1 0M2.6 0.4a1.3 1.3 0 1 0 0.1 0", ink, 1)
  );
};
