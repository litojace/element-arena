import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#5b1735";
/** A lotus opening, seen from the side: pointed petals in two rows. */
const petal = (
  k: Kit,
  lean: number,
  long: number,
  wide: number,
  back = false,
) =>
  group(
    path(
      `M0 0C${-wide} ${-long * 0.16} ${-wide * 1.1} ${-long * 0.62} 0 ${-long}C${wide * 1.1} ${-long * 0.62} ${wide} ${-long * 0.16} 0 0Z`,
      k.linear(
        back ? "lotusb" : "lotusf",
        [0, 0, 0, -20],
        [
          [0, "#fffbe9"],
          [0.5, back ? "#ffc9d8" : "#ffe9ee"],
          [1, back ? "#e8628f" : "#f58fb0"],
        ],
      ),
      ` stroke="${INK}" stroke-width="1.7"`,
    ) + line(`M0 ${-long * 0.2}V${-long * 0.72}`, "#e58aa8", 0.9, 0.6),
    `translate(0 9) rotate(${lean})`,
  );
export const blossom = (k: Kit) =>
  stick(INK) +
  leaf(104, INK, { long: 22, wide: 6 }) +
  leaf(-100, INK, { long: 19, wide: 6 }) +
  petal(k, -34, 22, 6.4, true) +
  petal(k, 34, 22, 6.4, true) +
  petal(k, 0, 24, 6.6, true) +
  petal(k, -66, 19, 5.6) +
  petal(k, 66, 19, 5.6) +
  petal(k, -24, 18, 6) +
  petal(k, 24, 18, 6) +
  petal(k, 0, 16.6, 6);
/** On the cloth: one lotus petal afloat on a line of water. */
export const PRINT =
  flat("M-5 0.6Q-1 -5.4 5.4 -3.4Q4 2 -5 0.6Z", "#ffd0dc") +
  line("M-3 -0.2Q0.4 -2.4 4 -2.6", "#e88fab", 0.8) +
  line("M-5.4 3.4Q-2.6 2 0 3.4T5.4 3.4", "#c3d2f4", 1.1);
