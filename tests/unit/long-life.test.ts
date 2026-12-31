import { expect, it } from "vitest";
import { LONG_LIFE } from "../../apps/client/src/skins/tailored/props/long-life";

/** Its straight strokes as sorted pairs of ends, turned round if `by` is -1. */
const strokes = (path: string, by: 1 | -1) => {
  let x = 0,
    y = 0;
  const found: string[] = [];
  for (const [, to, a, b] of path.matchAll(
    /([MHV])(-?[\d.]+)(?: (-?[\d.]+))?/g,
  )) {
    const from = [x, y];
    if (to === "V") y = +a;
    else x = +a;
    if (to === "M") y = +b;
    else
      found.push(
        [from, [x, y]]
          .map(([px, py]) => `${px * by + 0},${py}`)
          .sort()
          .join(" to "),
      );
  }
  return found.sort();
};

// Views are mirrored in places (the right one, the Plaza's front): Mossloth's
// paper once said "Tâm" backwards there.
it("draws the round long life the same mirrored", () => {
  expect(strokes(LONG_LIFE, 1).length).toBeGreaterThan(8);
  expect(strokes(LONG_LIFE, -1)).toEqual(strokes(LONG_LIFE, 1));
});
