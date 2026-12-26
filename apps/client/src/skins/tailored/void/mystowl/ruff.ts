import { group } from "../../../../champion-redesign/kit";
import { plate, rune } from "../../armor/steel";
import type { Kit, TailorView } from "../../types";
import { IRON } from "./iron";

/**
 * Black quills for a ruff, from Stage II: they stand in a fan behind the hood,
 * and at Stage III they are the length of a sword each, the light in every one.
 */
const blade = (long: number) =>
  `M-3.4 0L-7.6 ${-long * 0.34}L-5 ${-long * 0.36}L-7 ${-long * 0.66}L-4 ${-long * 0.68}L0 ${-long}L4 ${-long * 0.68}L7 ${-long * 0.66}L5 ${-long * 0.36}L7.6 ${-long * 0.34}L3.4 0Z`;
interface Fan {
  /** Where they all grow from. */
  x: number;
  y: number;
  turns: readonly number[];
  long: number;
}
const FANS: Record<"round" | "left", Record<2 | 3, Fan>> = {
  round: {
    2: { x: 100, y: 122, turns: [68, 86, 104], long: 78 },
    3: {
      x: 100,
      y: 122,
      turns: [38, 53, 68, 83, 98, 113],
      long: 104,
    },
  },
  left: {
    2: { x: 122, y: 124, turns: [44, 62, 80], long: 62 },
    3: {
      x: 122,
      y: 126,
      turns: [22, 38, 54, 70, 86],
      long: 84,
    },
  },
};
export const ruff = (k: Kit, { dir, stage }: TailorView) => {
  if (stage < 2) return "";
  const { x, y, turns, long } =
    FANS[dir === "left" ? "left" : "round"][stage as 2 | 3];
  const one = (name: string, turn: number) =>
    group(
      plate(k, name, blade(long), IRON, {
        span: [-7, -long * 0.7, 7, -long * 0.3],
        rim: 1.2,
      }) + rune(IRON, `M0 ${-long * 0.42}V${-long * 0.86}`, 1.3),
      `translate(${x} ${y}) rotate(${turn})`,
    );
  // The highest lie furthest back.
  return turns
    .map(
      (turn, i) =>
        one(`f${i}`, turn) + (dir === "left" ? "" : one(`g${i}`, -turn)),
    )
    .join("");
};
