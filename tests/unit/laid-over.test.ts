import { expect, it } from "vitest";
import {
  laidOver,
  type Tint,
} from "../../apps/client/src/ultimate-fx/laid-over";

const channels = (color: number) =>
  [16, 8, 0].map((shift) => (color >> shift) & 0xff);
/** What `floor` looks like with `fills` painted on it in turn. */
const painted = (floor: number, ...fills: Tint[]) =>
  fills.reduce(
    (seen, { color, alpha }) =>
      channels(color).map((c, i) => c * alpha + seen[i] * (1 - alpha)),
    channels(floor),
  );
const SOIL = 0x2b3b22,
  TURF = 0x3f8a43;

it.each([
  [1, 1],
  [0.92, 0.8],
  [0.46, 0.4],
  [0.1, 0.9],
  [0, 0.5],
  [0.5, 0],
])("looks as the two fills do, %s over %s", (over, under) => {
  const top = { color: TURF, alpha: over },
    below = { color: SOIL, alpha: under };
  for (const floor of [0x000000, 0xffffff, 0xb0763f]) {
    const one = painted(floor, laidOver(top, below)),
      two = painted(floor, below, top);
    one.forEach((c, i) => expect(Math.abs(c - two[i])).toBeLessThan(1));
  }
});

it("is nothing where neither shows", () => {
  expect(
    laidOver({ color: TURF, alpha: 0 }, { color: SOIL, alpha: 0 }),
  ).toEqual({ color: TURF, alpha: 0 });
});
