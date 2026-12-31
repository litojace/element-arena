/** The nut let go at the knock (scripts/series/episodes/ep1/dropped-nut.ts). */
import { expect, it } from "vitest";
import {
  droppedNut,
  LET_GO_AT,
} from "../../scripts/series/episodes/ep1/dropped-nut";

const at = (frame: number) => droppedNut(frame / 30);
const frames = Array.from({ length: 66 }, (_, i) => at(i));

it("comes down onto the table, and never goes through it", () => {
  expect(at(0).lifted).toBeGreaterThan(20);
  frames.forEach(({ lifted }) => expect(lifted).toBeGreaterThanOrEqual(-1e-9));
  expect(at(6).lifted).toBeCloseTo(0);
});
it("starts on the paw that lets go of it, not in the air", () => {
  const { x, y, lifted } = at(0),
    [pawX, pawY] = LET_GO_AT,
    HALF_A_PAW = 7;
  expect(Math.abs(x - pawX)).toBeLessThan(HALF_A_PAW / 2);
  // (Its foot is on the paw's upper half.)
  expect(pawY - (y - lifted!)).toBeGreaterThan(0);
  expect(pawY - (y - lifted!)).toBeLessThan(HALF_A_PAW);
});
it("then lies still", () => {
  const rest = at(40);
  expect(rest.lifted).toBeCloseTo(0);
  frames.slice(40).forEach((it) => {
    expect(it.x).toBe(rest.x);
    expect(it.turn).toBeCloseTo(rest.turn!, 3);
  });
});
