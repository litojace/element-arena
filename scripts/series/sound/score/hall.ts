/** The hall the orchestra sits in: short, and with no lows of its own, so that
 *  a stop is heard as a stop. */
import { filter, samples } from "../dsp";
import type { Stereo } from "../mix";

/** How long each way round is, in seconds: none a multiple of another. */
const WAYS = [
  0.0297, 0.0371, 0.0411, 0.0437, 0.0503, 0.0571, 0.0613, 0.0677,
] as const;
/** So much is left after one way round. */
const KEPT = 0.66;
const DARK_HZ = 3200;
const NO_LOWS_HZ = 260;

/** What comes back of it, for both ears. */
export function hall([left, right]: Stereo): Stereo {
  const lines = WAYS.map((s) => new Float32Array(samples(s))),
    dull = WAYS.map(() => filter("low", DARK_HZ)),
    thin = [filter("high", NO_LOWS_HZ), filter("high", NO_LOWS_HZ)] as const,
    out = [
      new Float32Array(left.length),
      new Float32Array(left.length),
    ] as const;
  const heard = new Float64Array(WAYS.length);
  for (let i = 0; i < left.length; i++) {
    const goes = [thin[0].run(left[i]), thin[1].run(right[i])];
    let sum = 0;
    for (let n = 0; n < lines.length; n++)
      sum += heard[n] = lines[n][i % lines[n].length];
    for (let n = 0; n < lines.length; n++) {
      out[n % 2][i] += heard[n] * (n % 4 < 2 ? 0.4 : -0.4);
      lines[n][i % lines[n].length] =
        goes[n % 2] + dull[n].run((heard[n] - sum / 4) * KEPT);
    }
  }
  return out;
}
