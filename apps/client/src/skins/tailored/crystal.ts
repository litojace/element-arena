import { flat, group, line } from "../../champion-redesign/kit";
import type { Kit } from "./types";

export interface Crystal {
  x: number;
  y: number;
  tall: number;
  half: number;
  turn: number;
}
/** Its colors from the root up to the tip, and its face away from the light. */
export interface CrystalLight {
  root: string;
  body: string;
  tip: string;
  far: string;
}
/** A crystal from its foot at (x, y): two faces, a ridge, its light inside. */
export const crystal = (
  k: Kit,
  name: string,
  { x, y, tall, half, turn }: Crystal,
  { root, body, tip, far }: CrystalLight,
) => {
  const shoulder = -tall * 0.72,
    at = (value: number) => +value.toFixed(1);
  return group(
    k.form(
      `M${at(-half * 0.7)} 3L${-half} ${at(shoulder)}L${at(-half * 0.1)} ${-tall}L${half} ${at(shoulder + 3)}L${at(half * 0.7)} 3Z`,
      k.linear(
        name,
        [0, 3, 0, -tall],
        [
          [0, root],
          [0.45, body],
          [1, tip],
        ],
      ),
      flat(
        `M${at(half * 0.1)} 3L${at(half * 0.2)} ${at(shoulder + 4)}L${at(-half * 0.1)} ${-tall}L${half} ${at(shoulder + 3)}L${at(half * 0.7)} 3Z`,
        far,
        0.6,
      ) +
        line(
          `M${at(-half * 0.62)} ${at(-tall * 0.1)}L${at(-half * 0.68)} ${at(shoulder + 2)}`,
          "#ffffff",
          1.8,
          0.9,
        ),
    ),
    `translate(${x} ${y}) rotate(${turn})`,
  );
};
