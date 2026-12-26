import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { bloom } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#771e42";
/** A small pink rice cake folded in its salted cherry leaf, as it is served. */
const mochi = (k: Kit) =>
  k.form(
    "M-10 2Q-11 -7 0 -8.4Q11 -7 10 2Q9 8.6 0 8.6Q-9 8.6 -10 2Z",
    k.linear(
      "mochi",
      [-6, -8, 6, 9],
      [
        [0, "#fff1f5"],
        [0.5, "#ffc0d2"],
        [1, "#e67f9f"],
      ],
    ),
    line("M-5 -5Q-2 -7 2 -6.4", "#ffffff", 1.6, 0.9),
  ) +
  path(
    "M-10.6 0Q-4 -5.6 2.4 0.6Q8 -3.6 11 -0.4Q11.4 8 2 10.4Q-8 11.4 -10.6 0Z",
    "#6f9a4c",
    ` stroke="${INK}" stroke-width="1.8"`,
  ) +
  line("M-8.6 2Q-1 5 9.6 2M-3 3.6L-4.4 8M2.6 3.8L3.4 8.4", "#b9d38a", 1.1, 0.9);
/** Cherry blossom: five slim petals, each notched at its tip. */
const PETAL =
  "M0 1Q-5.8 -4 -5.4 -9.6Q-4.4 -13.4 -2 -13.8L0 -11.6L2 -13.8Q4.4 -13.4 5.4 -9.6Q5.8 -4 0 1Z";
const HEART = Array.from({ length: 5 }, (_, i) => {
  const a = ((i * 72 - 54) * Math.PI) / 180;
  return [+(Math.cos(a) * 4.6).toFixed(1), +(Math.sin(a) * 4.6).toFixed(1)];
});
export const blossom = (k: Kit) =>
  stick(INK) +
  group(mochi(k), "translate(10 12) rotate(-14)") +
  bloom(k, "cherry", {
    petal: PETAL,
    count: 5,
    reach: 13.8,
    colors: ["#ee7fa6", "#ffc3d6", "#fff1f5"],
    ink: INK,
  }) +
  line(HEART.map(([x, y]) => `M0 0L${x} ${y}`).join(""), "#d6457c", 1.1) +
  HEART.map(([x, y]) => dot(x, y, 1.2, 1.2, "#ffd75e")).join("") +
  dot(0, 0, 1.6, 1.6, "#d6457c");
/** On the cloth: petals coming down, each with the small nick at its tip. */
const FALLEN =
  "M0 4Q-2.6 0.6 -1.9 -2.6Q-1.4 -3.8 -0.6 -3.8L0 -3L0.6 -3.8Q1.4 -3.8 1.9 -2.6Q2.6 0.6 0 4Z";
export const PRINT =
  group(flat(FALLEN, "#ffd3df"), "translate(-1.6 0.6) rotate(-38)") +
  group(flat(FALLEN, "#fbbccf"), "translate(3.8 -2.6) rotate(64) scale(.78)");
