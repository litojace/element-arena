/** Looks that go over from one into another. */
import type { Look } from "../engine/thing";

const STEPS = 24;
export const mixed = (a: string, b: string, k: number) =>
  `#${[1, 3, 5]
    .map((i) => {
      const [p, q] = [a, b].map((it) => parseInt(it.slice(i, i + 2), 16));
      return Math.round(p + (q - p) * k)
        .toString(16)
        .padStart(2, "0");
    })
    .join("")}`;
/** Its look at every place of a slope, from 0 to 1. */
export const ramp = (look: (k: number) => Look) => {
  const all = Array.from({ length: STEPS }, (_, i) => look(i / (STEPS - 1)));
  return (k: number) =>
    all[Math.round(Math.min(1, Math.max(0, k)) * (STEPS - 1))];
};
