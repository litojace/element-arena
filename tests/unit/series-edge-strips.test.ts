/** A picture that stops before its frame does (scripts/series). */
import { expect, test } from "vitest";
import { stripAt } from "../../scripts/series/edge-strips";
import { isGap } from "../../scripts/series/video-edges";

const LENGTH = 200,
  DEPTH = 64;
/** An edge seen from outside in: the gray at each spot, `x` along, `y` deep. */
const seen = (gray: (x: number, y: number) => number) =>
  stripAt({
    gray: Uint8Array.from({ length: LENGTH * DEPTH }, (_, i) =>
      gray(i % LENGTH, Math.floor(i / LENGTH)),
    ),
    length: LENGTH,
    depth: DEPTH,
  });
const grass = (x: number, y: number) => 80 + ((x * 7 + y * 13) % 23);

test("a meadow that ends 32 pixels before the frame is found", () => {
  expect(seen((x, y) => (y < 32 ? 15 : grass(x, y)))).toBe(32);
});
test("so is a hairline, and a strip half behind a bough", () => {
  expect(seen((x, y) => (y < 1 ? 23 : grass(x, y)))).toBe(1);
  expect(
    seen((x, y) => (x < 100 ? 30 + (x % 9) : y < 32 ? 15 : grass(x, y))),
  ).toBe(32);
});
test("grass, a plain sky, the dark and a gap between boards are not", () => {
  expect(seen(grass)).toBe(0);
  expect(seen((_, y) => (y < 40 ? 190 : 120))).toBe(0);
  expect(seen(() => 4)).toBe(0);
  expect(seen((x, y) => (y < 1 ? 14 : 22 + (x % 4)))).toBe(0);
});
test("a thin line that passes along an edge is no gap; one that stays is", () => {
  const thin = { side: "top", from: 159.13, deepest: 2 } as const;
  expect(isGap({ ...thin, to: 159.25 })).toBe(false);
  expect(isGap({ ...thin, to: 160 })).toBe(true);
  expect(isGap({ ...thin, to: 159.13, deepest: 3 })).toBe(true);
});
