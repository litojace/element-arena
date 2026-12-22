import { describe, expect, it } from "vitest";
import { LowPace } from "../../apps/client/src/plaza/plaza-low-pace";

/*
 * The Plaza at Low drew 30 frames a second however light its frames were
 * (owner's phone, 21 Dec: 28 fps with the main thread 3% busy). It now
 * draws every frame the screen gives while the device keeps up, and steps
 * down to an even 30 only when it can't hold 40.
 */
const run = (pace: LowPace, from: number, ms: number, every: number) => {
  let drawn = 0;
  for (let t = from; t < from + ms; t += every)
    if (pace.draw(t, false)) drawn++;
  return drawn;
};

describe("the Plaza's pace at Low", () => {
  it("draws every frame of a 60 Hz screen while the device keeps up", () => {
    const pace = new LowPace(() => true);
    const drawn = run(pace, 0, 20_000, 1000 / 60);
    expect(drawn / 20).toBeGreaterThan(58);
    expect(pace.stepped).toBe(false);
  });

  it("stays at every frame for a phone that holds 45", () => {
    const pace = new LowPace(() => true);
    run(pace, 0, 20_000, 1000 / 45);
    expect(pace.stepped).toBe(false);
  });

  it("steps down to an even 30 when the device can't hold 40", () => {
    const pace = new LowPace(() => true);
    // A phone that only manages 35 frames a second.
    run(pace, 0, 12_000, 1000 / 35);
    expect(pace.stepped).toBe(true);
    // Then: about 30 a second, even on a 60 Hz screen.
    const drawn = run(pace, 12_000, 10_000, 1000 / 60);
    expect(drawn / 10).toBeGreaterThan(28);
    expect(drawn / 10).toBeLessThan(31);
  });

  it("is not judged by frames while the Plaza is covered", () => {
    const pace = new LowPace(() => true);
    for (let t = 0; t < 20_000; t += 100) pace.draw(t, true);
    expect(pace.stepped).toBe(false);
  });

  it("keeps the scene's own cap (a 120 Hz screen draws about 60)", () => {
    let n = 0;
    const pace = new LowPace(() => n++ % 2 === 0);
    const drawn = run(pace, 0, 10_000, 1000 / 120);
    expect(drawn / 10).toBeGreaterThan(58);
    expect(drawn / 10).toBeLessThan(62);
  });
});
