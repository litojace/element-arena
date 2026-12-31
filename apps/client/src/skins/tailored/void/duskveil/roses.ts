import { dot, group, line } from "../../../../champion-redesign/kit";
import { opening, plate, rune } from "../../armor/steel";
import type { Kit } from "../../types";
import { CRIMSON, INK, STEEL } from "./crimson";

/** A rose of red light on the throne's briar. */
export const rose = (x: number, y: number, r: number) =>
  dot(x, y, r + 1.4, r + 1.4, INK) +
  dot(x, y, r, r, CRIMSON.base) +
  dot(x - r * 0.2, y - r * 0.2, r * 0.66, r * 0.66, STEEL.rune) +
  line(
    `M${x - r * 0.4} ${y}Q${x} ${y - r * 0.8} ${x + r * 0.4} ${y - r * 0.1}Q${x + r * 0.2} ${y + r * 0.5} ${x - r * 0.1} ${y + r * 0.1}`,
    STEEL.hot,
    1.1,
    0.9,
  );

/** Its seal, a rose in full bloom round (0, 0), 17 to a petal's edge. */
const PETAL = "M-6 -3Q-13 -12 -6 -16Q0 -18.6 6 -16Q13 -12 6 -3Z";
const HEART = "M0 -8Q8 -7 7.6 0Q7 7.6 0 7.6Q-7.6 7 -7.6 0Q-7 -8 0 -8Z";
const LEAF = "M12 9Q23 7 29 16Q19 21 12 9Z";
/** On the hood's back, and larger on the throne's: a rose, two steel leaves. */
export const roseSeal = (k: Kit, transform: string) => {
  const leaf = (name: string) =>
    plate(k, name, LEAF, STEEL, { span: [12, 8, 28, 18], rim: 1 }) +
    rune(STEEL, "M15 11Q21 12 25 15.4", 1.1);
  return group(
    leaf("lr") +
      group(leaf("ll"), "scale(-1 1)") +
      [36, 108, 180, 252, 324]
        .map((turn) =>
          group(
            line(PETAL, INK, 3) +
              line(PETAL, CRIMSON.base, 1) +
              dot(0, -9.6, 7.6, 5.8, CRIMSON.base) +
              line("M-6.6 -12.6Q0 -16.6 6.6 -12.6", CRIMSON.light, 1.4, 0.9),
            `rotate(${turn})`,
          ),
        )
        .join("") +
      opening(k, "seal", STEEL, HEART, [0, 0, 10]) +
      line("M-3.6 1Q-1 -5 3 -1.6Q4 3 -0.6 2.4", CRIMSON.base, 1.5),
    transform,
  );
};
