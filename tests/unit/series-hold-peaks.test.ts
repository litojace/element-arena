/** The film's voices: a peak is held, the rest is left alone. */
import { describe, expect, it } from "vitest";
import { fromDb, RATE } from "../../scripts/series/sound/dsp";
import { holdPeaks } from "../../scripts/series/sound/hold-peaks";

/** A soft tone with one loud stretch in its middle. */
const tone = () =>
  Float32Array.from(
    { length: RATE },
    (_, i) =>
      Math.sin((2 * Math.PI * 440 * i) / RATE) *
      (i > RATE * 0.4 && i < RATE * 0.45 ? 1.5 : 0.2),
  );
describe("holdPeaks", () => {
  it("lets no peak over the ceiling", () => {
    const ear = tone();
    holdPeaks([ear], -3);
    expect(Math.max(...ear.map(Math.abs))).toBeLessThanOrEqual(
      fromDb(-3) + 1e-4,
    );
  });
  it("leaves what is far from a peak as it was", () => {
    const ear = tone(),
      was = tone();
    holdPeaks([ear], -3);
    expect(ear.slice(0, RATE * 0.39)).toEqual(was.slice(0, RATE * 0.39));
  });
  it("turns down without a jump", () => {
    const lower = holdPeaks([tone()], -3);
    const step = Math.max(
      ...lower.slice(1).map((v, i) => Math.abs(v - lower[i])),
    );
    expect(step).toBeLessThan(0.2);
  });
});
