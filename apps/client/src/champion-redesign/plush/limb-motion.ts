import type { Redesign } from "../registry";

type Motion = Pick<Redesign, "limbSwing" | "armReach">;

/** Paws: they cross the belly less than long arms did, and raise to the side. */
const RAISE = 1.1;
export const PAWS: Motion = {
  limbSwing(turn, { up, lateral }) {
    if (lateral) return turn;
    const out = turn * up;
    if (out < 0) return turn * 0.5;
    return out > RAISE ? up * (RAISE + (out - RAISE) * 0.55) : turn;
  },
  armReach: { slide: 4, length: 1.55 },
};
/** Limbs that already reach out at rest (fins, tentacles): they beat, no more. */
export const FLIPPERS: Motion = {
  limbSwing: (turn, { lateral }) => {
    const most = lateral ? 0.7 : 0.5;
    return most * Math.tanh(turn / most);
  },
};
