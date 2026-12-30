import { expect, test } from "vitest";
import { SLOTH } from "../../scripts/series/episodes/ep1/sloth-time";
import { fallsAt } from "../../scripts/series/episodes/ep1/the-fall";

const FRAME = 1 / 30;
const speedAt = (t: number) => fallsAt(t + FRAME).y - fallsAt(t).y;

test("the box falls faster and faster until the bubble has it", () => {
  for (let t = 0.4; t < SLOTH.bubble - 2 * FRAME; t += FRAME)
    expect(speedAt(t + FRAME), `at ${t.toFixed(2)} s`).toBeGreaterThan(
      speedAt(t),
    );
});
test("the bubble brakes it hard, in four frames", () => {
  const falls = speedAt(SLOTH.bubble - FRAME);
  expect(Math.abs(speedAt(SLOTH.bubble + 4 * FRAME))).toBeLessThan(falls * 0.2);
});
