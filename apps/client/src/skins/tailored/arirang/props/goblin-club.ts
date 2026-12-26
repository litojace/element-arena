import { dot, flat, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * The dokkaebi's club: a branch as it grew, thick and full of knots at one end.
 * Its grip is at (0, 0), its head up at (0, -44).
 */
const KNOTS = [
  [-6.4, -45, 3.2],
  [5.6, -39, 3],
  [-5.4, -31.6, 2.6],
  [3.8, -50, 2.4],
] as const;
export const goblinClub = (k: Kit, ink: string) =>
  KNOTS.map(([x, y, r]) => dot(x * 1.2, y, r + 1.4, r + 1.4, ink)).join("") +
  k.form(
    "M-3.4 6Q-4.2 -8 -5.4 -20Q-9.6 -30 -9 -42Q-8.4 -53.6 0 -54Q8.8 -53.6 9 -42Q9.4 -30 5.2 -20Q4.2 -8 3.6 6Q0 8.4 -3.4 6Z",
    k.linear(
      "club",
      [-9, -30, 9, -26],
      [
        [0, "#d79a5e"],
        [0.4, "#9a6234"],
        [1, "#4e2c16"],
      ],
    ),
    line(
      "M-2 2Q-2.6 -14 -4.6 -26M1.4 0Q1.8 -16 4.6 -30Q5.6 -38 3 -46",
      "#4e2c16",
      1.1,
      0.6,
    ) +
      line("M-5.4 -46Q-4 -51 0.6 -51.4", "#ffdcae", 1.6, 0.8) +
      flat("M4 -20Q9 -32 8 -46Q7 -52 1 -54H12V6H3Z", "#3a1f10", 0.24),
  ) +
  KNOTS.map(
    ([x, y, r]) =>
      dot(x, y, r, r * 0.92, "#b97b45") +
      dot(x, y, r * 0.52, r * 0.48, "#5a3218") +
      dot(x - r * 0.36, y - r * 0.4, r * 0.26, r * 0.22, "#ffe3bd"),
  ).join("");
