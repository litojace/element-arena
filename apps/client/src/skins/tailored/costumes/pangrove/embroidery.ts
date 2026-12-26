import { flat, line } from "../../../../champion-redesign/kit";

/** The shirt's lotus, sewn by hand at the hem: a flower, a leaf and a bud. */
const THREAD = {
  stem: "#3f8d56",
  leaf: "#5fb06a",
  vein: "#d5f0b8",
  petal: "#fff3f2",
  rose: "#e0527f",
  heart: "#ffd257",
};
const PETALS = [-66, 66, -34, 34, 0];
export const sewnLotus = () =>
  line("M0 0Q-1 5 1 9M6.6 -3.4Q5.6 4 2 9", THREAD.stem, 1.2) +
  flat(
    "M-10.4 4.6Q-7 0.6 -2 3.4Q-3.4 8 -8.4 7.6Q-10.2 6.6 -10.4 4.6Z",
    THREAD.leaf,
  ) +
  line("M-9.6 5.4Q-6 4 -2.8 4.4", THREAD.vein, 0.7) +
  PETALS.map(
    (turn) =>
      `<g transform="rotate(${turn})">${flat("M0 0C-3 -2.4 -2.6 -6.4 0 -8.8C2.6 -6.4 3 -2.4 0 0Z", THREAD.rose)}${flat("M0 -0.6C-2 -2.6 -1.7 -5.4 0 -7.2C1.7 -5.4 2 -2.6 0 -0.6Z", THREAD.petal)}</g>`,
  ).join("") +
  flat("M-1.5 -0.6Q0 -2.2 1.5 -0.6Q0 0.9 -1.5 -0.6Z", THREAD.heart) +
  // The bud beside it.
  flat("M6.6 -3Q4.4 -5.6 6.8 -9Q9.2 -5.6 6.6 -3Z", THREAD.rose);
