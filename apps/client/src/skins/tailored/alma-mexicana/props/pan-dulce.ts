import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** Sweet bread. Each is drawn round (0, 0), some 20 units wide. */
const CRUST = { lit: "#ffd898", base: "#e2984a", deep: "#9a5220" };
export const SUGARS = {
  pink: { lit: "#ffd9e2", base: "#ff9db8", deep: "#c4527c" },
  yellow: { lit: "#fff7c2", base: "#ffd95e", deep: "#bd8420" },
  cocoa: { lit: "#c98a62", base: "#8a4c30", deep: "#4c2216" },
  white: { lit: "#ffffff", base: "#fff1dc", deep: "#c9a283" },
} as const;
export type Sugar = keyof typeof SUGARS;

const crustFill = (k: Kit) =>
  k.linear(
    "crust",
    [0, -8, 0, 8],
    [
      [0, CRUST.lit],
      [0.5, CRUST.base],
      [1, CRUST.deep],
    ],
  );
/** A concha: a round bun under a sugar crust scored like a shell. */
export const concha = (k: Kit, sugar: Sugar) => {
  const { lit, base, deep } = SUGARS[sugar];
  const rays = [-7.4, -4, 0, 4, 7.4]
    .map((x) => `M0 3.4Q${x * 0.9} 0 ${x} ${-7.4 + Math.abs(x) * 0.42}`)
    .join("");
  return (
    path(
      "M-11 2.4Q-11.4 7.6 0 7.8Q11.4 7.6 11 2.4Q8 -3 0 -3Q-8 -3 -11 2.4Z",
      crustFill(k),
      ' stroke-width="1.8"',
    ) +
    k.form(
      "M-10.8 2.6Q-10.4 -8 0 -8.4Q10.4 -8 10.8 2.6Q8.6 5 6.4 3.6Q4.4 5.6 2.2 4Q0 5.8 -2.2 4Q-4.4 5.6 -6.4 3.6Q-8.6 5 -10.8 2.6Z",
      k.radial(
        `sugar-${sugar}`,
        [-3.6, -5.4, 14],
        [
          [0, lit],
          [0.5, base],
          [1, deep],
        ],
      ),
      line(rays, deep, 1.5, 0.85) + dot(-4.6, -5, 1.9, 1.1, "#ffffff", 0.7),
      { extra: ' stroke-width="1.8"' },
    )
  );
};
/** An oreja: a leaf of puff pastry rolled in from both sides, sugared. */
export const oreja = (k: Kit) =>
  path(
    "M0 7.6Q-3 3.6 -8.4 2.6Q-12 -1 -9 -5.8Q-4.6 -9 0 -4.4Q4.6 -9 9 -5.8Q12 -1 8.4 2.6Q3 3.6 0 7.6Z",
    crustFill(k),
    ' stroke-width="1.8"',
  ) +
  line(
    "M-1 3Q-6 1.6 -7.6 -1.6Q-7 -5 -4 -4.4Q-1.8 -2.6 -4.4 -1.4M1 3Q6 1.6 7.6 -1.6Q7 -5 4 -4.4Q1.8 -2.6 4.4 -1.4",
    CRUST.deep,
    1.3,
    0.9,
  ) +
  dot(-3, 1.6, 0.6, 0.6, "#fff") +
  dot(5.4, 0.6, 0.6, 0.6, "#fff");
/** A cuernito: a crescent rolled in ridges. */
export const cuernito = (k: Kit) =>
  path(
    "M-12 4.4Q-10.6 -6.6 0 -7.2Q10.6 -6.6 12 4.4Q9 6.4 7 3.4Q4 .8 0 .8Q-4 .8 -7 3.4Q-9 6.4 -12 4.4Z",
    crustFill(k),
    ' stroke-width="1.8"',
  ) +
  line(
    "M-7.8 -4Q-6.6 0 -7 3M-2.8 -7Q-1.6 -3 -2.4 .8M2.8 -7Q1.6 -3 2.4 .8M7.8 -4Q6.6 0 7 3",
    CRUST.deep,
    1.3,
    0.8,
  ) +
  flat("M-6 -4.4Q-3 -6.2 0 -6Q-3 -4.8 -5.4 -3Z", "#fff0c4", 0.7);
/** One of them placed: `bread` drawn at (x, y). */
export const placed = (
  bread: string,
  x: number,
  y: number,
  size = 1,
  turn = 0,
) => group(bread, `translate(${x} ${y}) rotate(${turn}) scale(${size})`);
