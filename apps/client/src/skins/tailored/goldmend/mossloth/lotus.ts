import { flat, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { gloss, tile } from "../../vestment/porcelain";
import { DUSK, WARE } from "./ware";

/** One petal of a lotus, from its foot at (0, 0) up to its point. */
export interface LotusPetal {
  turn: number;
  long: number;
  half: number;
  /** One further in: its shade is deeper. */
  inner?: boolean;
}
const shape = (half: number, long: number) => {
  const at = (x: number, y: number) =>
    `${+(x * half).toFixed(1)} ${+(-y * long).toFixed(1)}`;
  return `M${at(-0.34, 0)}C${at(-1.1, 0.24)} ${at(-1.24, 0.62)} ${at(-0.5, 0.86)}Q${at(-0.14, 0.94)} ${at(0, 1)}Q${at(0.14, 0.94)} ${at(0.5, 0.86)}C${at(1.24, 0.62)} ${at(1.1, 0.24)} ${at(0.34, 0)}Z`;
};
const petal = (k: Kit, name: string, { long, half, inner }: LotusPetal) => {
  const y = (share: number) => +(-share * long).toFixed(1),
    x = (share: number) => +(share * half).toFixed(1);
  return tile(k, name, shape(half, long), WARE, {
    span: [0, y(1), 0, 0],
    rim: +Math.min(1.5, 0.7 + long * 0.008).toFixed(2),
    inner:
      flat(
        shape(half, long),
        k.linear(
          `${name}t`,
          [0, y(1), 0, 0],
          [
            [0, DUSK.deep],
            [0.24, DUSK.pale],
            [0.56, WARE.white],
            [1, inner ? WARE.light : WARE.shade],
          ],
        ),
      ) +
      line(
        `M0 ${y(0.06)}V${y(0.8)}M${x(-0.2)} ${y(0.06)}Q${x(-0.72)} ${y(0.4)} ${x(-0.4)} ${y(0.72)}M${x(0.2)} ${y(0.06)}Q${x(0.72)} ${y(0.4)} ${x(0.4)} ${y(0.72)}`,
        DUSK.deep,
        1,
        0.42,
      ) +
      gloss(
        `M${x(-0.68)} ${y(0.34)}Q${x(-0.8)} ${y(0.54)} ${x(-0.56)} ${y(0.72)}`,
        +Math.min(2.6, 0.8 + long * 0.016).toFixed(1),
      ),
  });
};
/** Petals from one foot, the first ones furthest behind. */
export const lotus = (k: Kit, name: string, petals: readonly LotusPetal[]) =>
  petals
    .map((one, i) => group(petal(k, `${name}${i}`, one), `rotate(${one.turn})`))
    .join("");
/** The same petal on both sides. */
export const bothWays = (petal: LotusPetal): readonly LotusPetal[] => [
  { ...petal, turn: -petal.turn },
  petal,
];
