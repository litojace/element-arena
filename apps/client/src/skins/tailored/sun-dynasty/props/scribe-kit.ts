import {
  dot,
  flat,
  group,
  line,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD, LAPIS } from "../metal";

/** What hangs on a scribe's back: a long palette and a case for rolls. */
interface Slung {
  /** Its middle. */
  at: Pt;
  turn: number;
}
/** A wooden palette: a cake of red ink, one of black, reed pens in its slot. */
export const palette = (k: Kit, { at: [x, y], turn }: Slung) =>
  group(
    line("M-1.8 -24V-6M1.8 -22V-6", "#5a3510", 3.6) +
      line("M-1.8 -24V-6M1.8 -22V-6", "#e8c474", 1.8) +
      k.form(
        "M-7 -18Q0 -20 7 -18V19Q0 21 -7 19Z",
        k.linear(
          "palette",
          [-7, 0, 7, 4],
          [
            [0, "#e2a765"],
            [0.5, "#b8743a"],
            [1, "#6e3c18"],
          ],
        ),
        flat("M-3.6 -2H3.6V14H-3.6Z", "#4d2a10") +
          line("M-1.6 -1V13M1.6 -1V13", "#e8c474", 1.8) +
          flat("M-7 5H7V8.4H-7Z", GOLD.base) +
          dot(0, -13, 3.6, 3, "#3d200c") +
          dot(0, -13, 2.7, 2.2, "#e0492f") +
          dot(0, -6.4, 3.6, 3, "#3d200c") +
          dot(0, -6.4, 2.7, 2.2, "#1c1418") +
          dot(-0.8, -13.8, 0.8, 0.6, "#ffffff", 0.8),
      ),
    `translate(${x} ${y}) rotate(${turn})`,
  );
/** A round case for papyrus rolls, capped in gold at both ends. */
export const scrollCase = (k: Kit, { at: [x, y], turn }: Slung) => {
  const cap = (d: string, name: string) =>
    k.form(
      d,
      k.linear(
        name,
        [-7, 0, 7, 0],
        [
          [0, GOLD.lit],
          [0.45, GOLD.base],
          [1, GOLD.deep],
        ],
      ),
      "",
    );
  return group(
    k.form(
      "M-6 -20H6V20H-6Z",
      k.linear(
        "scrollcase",
        [-6, 0, 6, 0],
        [
          [0, "#7da2ff"],
          [0.4, LAPIS],
          [1, "#101f5c"],
        ],
      ),
      line("M-6 -7H6M-6 7H6", GOLD.base, 1.6),
    ) +
      cap("M-7.2 -18V-23.6Q0 -28 7.2 -23.6V-18Q0 -16 -7.2 -18Z", "casetop") +
      cap("M-7.2 18V23Q0 26.4 7.2 23V18Q0 20 -7.2 18Z", "casefoot"),
    `translate(${x} ${y}) rotate(${turn})`,
  );
};
