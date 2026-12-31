import { dot, group, line, path } from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit } from "../../types";

const INK = "#4a2e10";
/** One large sunflower, round (0, 0): two rows of petals, its seeds in a spiral. */
export const sunflower = (k: Kit) => {
  const row = (count: number, long: number, turn: number, color: string) =>
    Array.from({ length: count }, (_, i) =>
      group(
        path(
          `M0 -7Q-5 -${long * 0.66} 0 -${long}Q5 -${long * 0.66} 0 -7Z`,
          color,
          ` stroke="${INK}" stroke-width="1.5"`,
        ),
        `rotate(${turn + (i * 360) / count})`,
      ),
    ).join("");
  const seeds = Array.from({ length: 22 }, (_, i) => {
    const a = i * 2.4,
      r = 1.45 * Math.sqrt(i);
    return dot(Math.cos(a) * r, Math.sin(a) * r, 0.8, 0.8, "#c98a3c");
  }).join("");
  return (
    softGlow(k, "sunflower", "#ffe98a", [0, 0, 27], 0.95) +
    row(12, 20, 15, "#f2a81e") +
    row(12, 17.6, 0, "#ffd23c") +
    dot(0, 0, 9.2, 9.2, INK) +
    dot(0, 0, 7.8, 7.8, "#6e3f1a") +
    seeds +
    line("M-5 -4.4Q-3 -6.6 0 -6.8", "#d69a5a", 1.4, 0.8)
  );
};
/** A leaf of it, from (0, 0) out to the viewer's right. */
export const leaf =
  path(
    "M0 0Q6 -10 19 -6Q14 6 0 0Z",
    "#6fae3e",
    ` stroke="${INK}" stroke-width="1.6"`,
  ) + line("M1 -.6Q9 -3 16 -4.8", "#3f7426", 1.3);
