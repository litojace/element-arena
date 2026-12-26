import { line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { browBand } from "../brow-band";
import { INK, RED } from "./cloth";

/** The soldiers' topknot, worn to the wearer's right, tied with a red cord. */
const AT: Record<RedesignView, readonly [x: number, y: number, turn: number]> =
  {
    down: [84, 53, -14],
    left: [98, 51, 4],
    up: [116, 53, 14],
  };
const HAIR = { lit: "#8d7466", base: "#3f2d28", deep: "#1c1210" };
export const topknot = (dir: RedesignView) => (k: Kit) => {
  const [x, y, turn] = AT[dir];
  return (
    browBand(k, dir, { cloth: RED, ink: INK, wide: 6 }) +
    `<g transform="translate(${x} ${y}) rotate(${turn})">${
      k.form(
        "M-9 4Q-12 -3 -11.4 -10Q-9 -20 0 -20.4Q9 -20 11.4 -10Q12 -3 9 4Q0 7.6 -9 4Z",
        k.radial(
          "hair",
          [-3, -12, 17],
          [
            [0, HAIR.lit],
            [0.5, HAIR.base],
            [1, HAIR.deep],
          ],
        ),
        line(
          "M-6 -1Q-9 -10 -2 -17M0 0Q-2 -9 3 -17.6M6 -1Q6 -9 8 -14",
          HAIR.deep,
          1.3,
          0.9,
        ),
      ) +
      path(
        "M-9.6 -1.4Q0 2.4 9.6 -1.4L9.4 3.6Q0 7.2 -9.4 3.6Z",
        RED.base,
        ` stroke="${INK}" stroke-width="1.7"`,
      ) +
      line("M-7 0.6Q-2 2.4 3 2", RED.light, 1.1)
    }</g>`
  );
};
