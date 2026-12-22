import { afterEach, describe, expect, it } from "vitest";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { drawnShapes } from "../../apps/client/src/skins/svg-points";

type Points = [number, number][];
/** Points along a shape's own points, close enough to stand for its edge. */
const edge = (shape: Points): Points =>
  shape.flatMap(([x, y], i) => {
    const [nx, ny] = shape[(i + 1) % shape.length];
    return [0, 0.25, 0.5, 0.75].map((s): [number, number] => [
      x + (nx - x) * s,
      y + (ny - y) * s,
    ]);
  });
const gap = (a: Points, b: Points) =>
  Math.min(
    ...edge(a).flatMap(([x, y]) =>
      edge(b).map(([bx, by]) => Math.hypot(x - bx, y - by)),
    ),
  );

afterEach(() => useRedesign("tidefin", null));

describe("Tidefin's bandana in profile", () => {
  it("shows its knot and both tails whole: no gill lies over them", () => {
    useRedesign("tidefin", POLISHED.tidefin!);
    const { flame, ears } = creatureLayers("tidefin", "left", "normal").layers;
    // The two tails and the knot over them, from where the ribbon begins.
    const before = [...drawnShapes(flame.split("<g data-ribbon")[0])].length,
      knot = [...drawnShapes(flame)].slice(before, before + 3);
    expect(flame).toContain("data-ribbon");
    expect(knot.length).toBe(3);
    const gills = [...drawnShapes(ears)].filter((shape) => shape.length > 12);
    expect(gills.length).toBeGreaterThanOrEqual(2);
    // Clear by more than the lines round both, and than the gills sway.
    for (const piece of knot)
      for (const gill of gills) expect(gap(piece, gill)).toBeGreaterThan(3);
  });
});
