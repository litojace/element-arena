import { describe, expect, it } from "vitest";
import { RATE } from "../../scripts/series/sound/dsp";
import { OFF_BEAT, steps } from "../../scripts/series/sound/footsteps";

const LANDS = [0.1, 0.5, 0.9, 1.3, 1.7, 2.1];
/** Of one step: when it is first heard, and its loudest. */
function heard(sound: Float32Array, at: number) {
  const from = Math.floor((at - 0.05) * RATE),
    piece = sound.slice(Math.max(0, from), from + Math.round(0.3 * RATE));
  return {
    at: from / RATE + piece.findIndex((v) => Math.abs(v) > 1e-4) / RATE,
    loud: Math.max(...piece.map(Math.abs)),
  };
}

describe("steps", () => {
  const all = LANDS.map((at) => heard(steps(2.2, LANDS), at));
  it("sound when each foot comes down", () => {
    all.forEach((it, i) =>
      expect(Math.abs(it.at - LANDS[i])).toBeLessThan(OFF_BEAT + 0.004),
    );
  });
  it("are no clock: neither as far apart nor as loud as each other", () => {
    const gaps = all.slice(1).map((it, i) => it.at - all[i].at),
      louds = all.map((it) => it.loud);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeGreaterThan(0.008);
    expect(Math.max(...louds) / Math.min(...louds)).toBeGreaterThan(1.3);
  });
  it("are the same every time the film is made", () => {
    expect(steps(2.2, LANDS)).toEqual(steps(2.2, LANDS));
  });
});
