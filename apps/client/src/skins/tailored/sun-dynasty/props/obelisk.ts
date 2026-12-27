import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { GOLD } from "../metal";

/**
 * A small obelisk of rose granite, its point sheathed in gold: a square needle
 * that tapers, one face lit and one in shade.
 */
export const obelisk = (
  k: Kit,
  {
    foot: [x, y],
    tall,
    lean = 0,
    stone,
  }: {
    foot: Pt;
    tall: number;
    lean?: number;
    stone: { lit: string; base: string; deep: string };
  },
) => {
  const point = tall * 0.24;
  return `<g transform="translate(${x} ${y}) rotate(${lean})">${
    k.form(
      `M-11 0L-7.6 ${-tall + point}H7.6L11 0Z`,
      k.linear(
        "granite",
        [-11, -tall, 11, 0],
        [
          [0, stone.lit],
          [0.5, stone.base],
          [1, stone.base],
        ],
      ),
      flat(`M3.4 2L2.4 ${-tall}H12V2Z`, stone.deep, 0.6) +
        line(`M3.4 2L2.4 ${-tall}`, stone.lit, 0.9, 0.7) +
        flat(
          `M-7 ${-tall * 0.2}h1.4v1.4h-1.4zM-1 ${-tall * 0.34}h1.2v1.2h-1.2zM-5 ${-tall * 0.5}h1.2v1.2h-1.2zM-0.6 ${-tall * 0.6}h1.2v1.2h-1.2zM6.4 ${-tall * 0.3}h1.2v1.2h-1.2z`,
          stone.deep,
          0.7,
        ),
    ) +
    k.form(
      `M-9 ${-tall + point}L0 ${-tall}L9 ${-tall + point}Z`,
      GOLD.base,
      flat(
        `M2.6 ${-tall + point}L0 ${-tall}L9.4 ${-tall + point}Z`,
        GOLD.deep,
      ) +
        line(`M-5.6 ${-tall + point - 1.6}L-0.4 ${-tall + 2.4}`, GOLD.lit, 1.4),
    )
  }</g>`;
};
