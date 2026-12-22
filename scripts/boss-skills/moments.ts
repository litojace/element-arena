import { FPS, type Recording } from "./raid-player";

/** From the warning's start (a share of it), then seconds round the strike. */
const WIND_UP = [0.4];
const ROUND_STRIKE = [-0.1, 0.05, 0.25, 0.6, 1.2];

/** The frames that tell an attack: winding up, about to strike, then after. */
export function tellingFrames(
  { warnings }: Recording,
  { from, to }: { from: number; to: number },
): number[] {
  const warned = warnings.find((w) => w.from >= from && w.from < to);
  const times = warned
    ? [
        ...WIND_UP.map((k) => warned.from + (warned.at - warned.from) * k),
        ...ROUND_STRIKE.map((s) => warned.at + s),
      ]
    : [0.12, 0.27, 0.42, 0.57, 0.72, 0.87].map((k) => from + (to - from) * k);
  return times.map((t) => Math.round(Math.min(t, to - 0.05) * FPS));
}
