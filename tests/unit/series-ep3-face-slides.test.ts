/** A head that turns by degrees (props/face-slides.ts). */
import { expect, test } from "vitest";
import { slidAt } from "../../scripts/series/episodes/ep3/props/face-slides";

test("the middle of a face slides furthest, its outline not at all", () => {
  expect(slidAt(0, 0)).toBe(1);
  for (const [x, y] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0.8, 0.7],
  ])
    expect(slidAt(x, y)).toBe(0);
});
test("nothing on it folds over as it slides by 0.42 of its width", () => {
  const at = Array.from({ length: 201 }, (_, i) => i / 100 - 1).map(
    (x) => x + 0.42 * slidAt(x, 0),
  );
  expect(at.every((x, i) => i === 0 || x > at[i - 1])).toBe(true);
});
