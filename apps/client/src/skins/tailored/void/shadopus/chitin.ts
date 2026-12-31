import { flat, group } from "../../../../champion-redesign/kit";
import { plate, type Steel } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** The Abyss Stalker's shell: grown, not forged, but as hard, and plum-black. */
export const CHITIN: Steel = {
  deep: "#150a1c",
  base: "#4a3057",
  light: "#b48fc6",
  edge: "#f6dcf4",
  rune: "#ff3b9a",
  hot: "#ffe0ef",
};
export const INK = "#0b0510";
/** What it wears under the shell: a diver's quilted suit. */
export const SUIT = fabric("cotton", "#3a2342", {
  light: "#84608e",
  deep: "#160a1c",
});
export interface Spike {
  /** The middle of its foot. */
  at: readonly [x: number, y: number];
  tall: number;
  half: number;
  /** Clockwise from straight up. */
  turn: number;
}
/** A thorn of the shell: a little bent, its tip worn to a glow. */
export const spike = (
  k: Kit,
  name: string,
  { at: [x, y], tall, half, turn }: Spike,
) =>
  group(
    plate(
      k,
      name,
      `M${-half} 2Q${-half * 0.7} ${-tall * 0.5} 0 ${-tall}Q${half * 0.9} ${-tall * 0.5} ${half} 2Q0 ${half * 0.7} ${-half} 2Z`,
      CHITIN,
      {
        span: [-half, 0, half, 1],
        rim: 1.1,
        inner: flat(
          `M${-half} ${-tall * 0.58}H${half}V${-tall - 2}H${-half}Z`,
          k.linear(
            `${name}tip`,
            [0, -tall * 0.5, 0, -tall],
            [
              [0, CHITIN.rune, 0],
              [0.6, CHITIN.rune],
              [1, CHITIN.hot],
            ],
          ),
        ),
      },
    ),
    `translate(${x} ${y}) rotate(${turn})`,
  );
export const spikes = (k: Kit, name: string, all: readonly Spike[]) =>
  all.map((one, i) => spike(k, `${name}${i}`, one)).join("");
