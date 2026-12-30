/** The wave of a bow or of lips in brass, without the false notes a plain
 *  sawtooth makes in a computer. */
import { RATE } from "../dsp";

/** Rounds off the jump (the "polyBLEP" correction). */
function rounded(phase: number, step: number) {
  if (phase < step) {
    const k = phase / step;
    return k + k - k * k - 1;
  }
  if (phase > 1 - step) {
    const k = (phase - 1) / step;
    return k * k + k + k + 1;
  }
  return 0;
}
/** Give it the pitch of each sample; `first`: where in its wave it starts. */
export function sawtooth(first: number) {
  let phase = first % 1;
  return (hz: number) => {
    const step = hz / RATE;
    phase = (phase + step) % 1;
    return 2 * phase - 1 - rounded(phase, step);
  };
}
