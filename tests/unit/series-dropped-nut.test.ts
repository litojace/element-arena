/** The nut let go at the knock (scripts/series/episodes/ep1/dropped-nut.ts). */
import { expect, it } from "vitest";
import { droppedNut } from "../../scripts/series/episodes/ep1/dropped-nut";

const at = (frame: number) => droppedNut(frame / 30);
const frames = Array.from({ length: 66 }, (_, i) => at(i));

it("comes down onto the table, and never goes through it", () => {
  expect(at(0).lifted).toBeGreaterThan(20);
  frames.forEach(({ lifted }) => expect(lifted).toBeGreaterThanOrEqual(-1e-9));
  expect(at(6).lifted).toBeCloseTo(0);
});
it("then lies still, as big as the nuts in the bag", () => {
  const rest = at(40);
  expect(rest).toMatchObject({ big: 1 });
  expect(rest.lifted).toBeCloseTo(0);
  frames.slice(40).forEach((it) => {
    expect(it.x).toBe(rest.x);
    expect(it.turn).toBeCloseTo(rest.turn!, 3);
  });
});
