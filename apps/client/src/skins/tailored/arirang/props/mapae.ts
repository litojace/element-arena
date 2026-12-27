import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A mapae: the bronze token a royal inspector carried hidden, good for as many
 * post horses as run on it: three. A red cord through its ring, with a tassel.
 */
const BRONZE = { lit: "#ffe9a8", base: "#d79a3c", deep: "#7a4614" },
  CORD = { lit: "#ff9d86", base: "#d8342f", deep: "#7c1420" };
/** A running horse, eight wide, round (0, 0), its head to the left. */
const HORSE =
  "M-4.2 -1.8L-2.6 -3L-1.4 -1.4Q0.8 -1.8 2.4 -1.3L4.2 -0.4L2.8 0L3.8 2.4L2.9 2.6L1.6 0.7L-0.9 0.8L-2.2 2.6L-3.2 2.3L-2 0.4L-2.4 -1L-3.8 -0.8Z";
export function mapae(
  k: Kit,
  { at, r, turn = 0, ink }: { at: Pt; r: number; turn?: number; ink: string },
) {
  const unit = r / 11;
  const horse = (x: number, y: number) =>
    group(
      flat(HORSE, BRONZE.deep) +
        group(flat(HORSE, BRONZE.lit, 0.95), "translate(-0.4 -0.5)"),
      `translate(${x} ${y})`,
    );
  const tassel = (x: number, y: number) =>
    path(
      `M${x - 1.6} ${y}Q${x - 3} ${y + 4} ${x - 2.8} ${y + 9}Q${x} ${y + 10} ${x + 2.8} ${y + 9}Q${x + 3} ${y + 4} ${x + 1.6} ${y}Z`,
      CORD.base,
      ' stroke-width="1.3"',
    ) +
    line(
      `M${x - 0.8} ${y + 2.6}V${y + 8.6}M${x + 1} ${y + 2.6}V${y + 8.6}`,
      CORD.deep,
      0.8,
      0.8,
    );
  const cord = "M0 -13Q9 -18 13 -10T14.6 1";
  return group(
    line(cord, ink, 3.6) +
      line(cord, CORD.base, 1.9) +
      tassel(14.8, 0.6) +
      line("M-2.6 -11.6Q0 -17.4 2.6 -11.6", ink, 5) +
      line("M-2.6 -11.6Q0 -17.4 2.6 -11.6", BRONZE.base, 2.6) +
      k.form(
        "M-11 0A11 11 0 1 0 11 0A11 11 0 1 0 -11 0Z",
        k.radial(
          "mapae",
          [-4, -5, 19],
          [
            [0, BRONZE.lit],
            [0.4, BRONZE.base],
            [1, BRONZE.deep],
          ],
        ),
        line(
          "M-8.8 0A8.8 8.8 0 1 0 8.8 0A8.8 8.8 0 1 0 -8.8 0Z",
          BRONZE.deep,
          1.2,
          0.8,
        ) +
          line("M-8 -3.6A8.8 8.8 0 0 1 -1 -8.7", "#ffffff", 1.1, 0.8) +
          horse(0.4, -4.4) +
          horse(-2.4, 0.4) +
          horse(1.6, 4.8),
      ),
    `translate(${at.join(" ")}) rotate(${turn}) scale(${unit.toFixed(2)})`,
  );
}
