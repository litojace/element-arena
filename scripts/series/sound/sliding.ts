/** Tones whose pitch moves: a lamp's hum, a bow. */
import { RATE } from "./dsp";

/** `hz` at each second, and how loud its overtones are. */
export function sliding(
  hz: (t: number) => number,
  overtones: number,
  loud: (n: number, hz: number) => number,
) {
  let turns = 0;
  return (t: number) => {
    const now = hz(t);
    turns += now / RATE;
    let sum = 0;
    for (let n = 1; n <= overtones; n++)
      sum += Math.sin(2 * Math.PI * n * turns) * loud(n, n * now);
    return sum;
  };
}
/** From one pitch to another, each moment as many halftones as the last. */
export const slide =
  (from: number, to: number, seconds: number) => (t: number) =>
    from * (to / from) ** Math.min(1, t / seconds);
