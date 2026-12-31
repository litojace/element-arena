import { group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/** An open water lily from the side: pointed petals in a fan, a gold heart. */
export interface WaterLily {
  /** Where its stalk meets it. */
  at: Pt;
  size?: number;
  turn?: number;
  tones: { lit: string; base: string; deep: string };
  ink: string;
  leaf?: string;
}
/** Each petal: how far it leans, and how long it is; the back ones first. */
const PETALS = [
  [-66, 13.4],
  [66, 13.4],
  [-42, 16.4],
  [42, 16.4],
  [-20, 18.4],
  [20, 18.4],
  [0, 18],
] as const;
const petal = (long: number, wide = 4.3) =>
  `M0 0Q${-wide * 1.5} ${-long * 0.5} 0 ${-long}Q${wide * 1.5} ${-long * 0.5} 0 0Z`;
export const waterLily = (
  k: Kit,
  name: string,
  { at: [x, y], size = 1, turn = 0, tones, ink, leaf = "#4f9a4a" }: WaterLily,
) => {
  const fill = k.linear(
    name,
    [0, -18, 0, 0],
    [
      [0, tones.deep],
      [0.45, tones.base],
      [1, tones.lit],
    ],
  );
  return group(
    PETALS.map(
      ([lean, long]) =>
        `<path d="${petal(long)}" transform="rotate(${lean})" fill="${fill}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<g transform="rotate(${lean})">${line(`M0 -3V${-long * 0.62}`, tones.deep, 0.9, 0.6)}</g>`,
    ).join("") +
      // Its green sepals, and the gold it opens round.
      `<path d="M-7.4 -4.6Q-4 2.6 0 2.8Q4 2.6 7.4 -4.6Q3.6 -1.4 0 -3.4Q-3.6 -1.4 -7.4 -4.6Z" fill="${leaf}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
    `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
  );
};
