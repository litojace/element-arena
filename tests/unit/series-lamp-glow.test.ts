/** The bench lamp's glow never lies over the face of one who stands before it. */
import { describe, expect, it } from "vitest";
import { seenPast } from "../../scripts/series/episodes/ep2/kitchen/evening";
import { BENCH, onBench } from "../../scripts/series/episodes/ep2/kitchen-map";
import { skimming } from "../../scripts/series/episodes/ep2/clips/lenses";

const lens = skimming(onBench(0), { focal: 3000, on: { x: 540, y: 1000 } });
const flame = { x: 0, y: 0.1, up: BENCH.tall + 0.28 };
describe("the glow of the lamp on the bench", () => {
  it("is hidden by a head before it", () => {
    expect(seenPast(lens, flame, [onBench(0)])).toBeLessThan(0.05);
  });
  it("is whole past one who stands aside, or behind it", () => {
    expect(seenPast(lens, flame, [onBench(1.5)])).toBe(1);
    expect(seenPast(lens, flame, [onBench(0, -0.5)])).toBe(1);
    expect(seenPast(lens, flame, [])).toBe(1);
  });
});
