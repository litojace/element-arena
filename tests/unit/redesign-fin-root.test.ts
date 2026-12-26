import "../../apps/client/src/animation/rig-drawings";
import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";

afterEach(() => useRedesign("glacelle", null));

type Point = readonly [x: number, y: number];
const numbers = (tag: string, ...names: string[]) =>
  names.map((name) => Number(tag.match(new RegExp(` ${name}="([^"]+)"`))![1]));
/** How solid a gradient is at a point of the drawing it fills. */
function solidIn(gradient: string, [x, y]: Point) {
  const [x1, y1, x2, y2] = numbers(gradient, "x1", "y1", "x2", "y2"),
    along =
      ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) /
      ((x2 - x1) ** 2 + (y2 - y1) ** 2);
  const stops = [...gradient.matchAll(/<stop [^>]*>/g)].map(([tag]) => ({
    at: numbers(tag, "offset")[0],
    solid: Number(tag.match(/stop-opacity="([^"]+)"/)?.[1] ?? 1),
  }));
  const next = stops.findIndex(({ at }) => at >= along);
  if (next < 0) return stops.at(-1)!.solid;
  if (next === 0) return stops[0].solid;
  const [a, b] = [stops[next - 1], stops[next]];
  return a.solid + ((b.solid - a.solid) * (along - a.at)) / (b.at - a.at);
}
/** How solid the gradients a layer is filled with are at a point, together. */
function solidAt(defs: string, layer: string, point: Point) {
  const clear = [...layer.matchAll(/fill="url\(#([^)]+)\)"/g)].map(
    ([, id]) =>
      1 -
      solidIn(
        defs.match(
          new RegExp(`<linearGradient id="${id}".*?</linearGradient>`),
        )![0],
        point,
      ),
  );
  return 1 - clear.reduce((all, one) => all * one, 1);
}

// Its fade into the body reached past the body's edge, once the arms' root was
// drawn there: the court showed through the fin's lower corner (25 Dec).
describe("Glacelle's fin is solid from the body's edge out", () => {
  /** Just outside the body's edge (BODY.front), from the fin's top line to its lowest. */
  const OUTSIDE = [
    [129.5, 122],
    [132, 134],
    [131.5, 142],
    [129.5, 146.5],
    [128.6, 148],
  ] as const;
  it.each(["down", "up"] as const)("%s", (dir) => {
    useRedesign("glacelle", POLISHED.glacelle!);
    const { defs, layers } = creatureLayers("glacelle", dir, "normal");
    for (const point of OUTSIDE)
      expect(solidAt(defs, layers.armR!, point), point.join()).toBeGreaterThan(
        0.85,
      );
  });
});
