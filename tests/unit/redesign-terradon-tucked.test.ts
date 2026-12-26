import { afterEach, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";

afterEach(() => useRedesign("terradon", null));

/** The points a path goes through and bends toward, in its own order. */
const pointsOf = (d: string) =>
  [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(
    ([, x, y]) => [Number(x), Number(y)] as const,
  );
const span = (values: number[]) => [Math.min(...values), Math.max(...values)];

// Shell Up tucks the head, the limbs and the body away and leaves the shell
// alone on the court. Seen from the front it was a bare box under a straight
// green band: only what shows round a standing Terradon had been drawn.
it.each(["down", "left", "up"] as const)(
  "Terradon 2.0 tucked in its shell shows plates in the middle of it (%s)",
  (dir) => {
    useRedesign("terradon", POLISHED.terradon!);
    const shell = creatureLayers("terradon", dir).layers.wings,
      outline = pointsOf(shell.match(/ d="([^"]+)"/)![1]!),
      seams = pointsOf(shell.match(/data-mark="seam".*?d="([^"]+)"/s)![1]!);
    const [left, right] = span(outline.map(([x]) => x)) as [number, number],
      [top, bottom] = span(outline.map(([, y]) => y)) as [number, number];
    // The middle third across, below the moss that hangs from the top.
    const inTheMiddle = seams.filter(
      ([x, y]) =>
        Math.abs(x - (left + right) / 2) < (right - left) / 6 &&
        y > (top + bottom) / 2,
    );
    expect(inTheMiddle.length, "corners of plates").toBeGreaterThan(2);
  },
);
