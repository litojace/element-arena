/** A flame lights itself, whatever shade is laid over the picture; a bead, or a
 *  flame that ducks in the dark, does not (scripts/series/engine/tip-lights.ts). */
import { expect, it, vi } from "vitest";
import type { Studio } from "../../scripts/series/engine/studio";
import { flamesOf, markTip } from "../../scripts/series/engine/tip-lights";

vi.mock("../../scripts/series/engine/figures", () => ({}));

/** A studio whose pen is twice as large, 100 to the right and 50 down. */
const studio = () =>
  ({
    c: { getTransform: () => ({ a: 2, b: 0, c: 0, d: 2, e: 100, f: 50 }) },
    tips: [],
  }) as unknown as Studio;

it("a flame that shines is a light over all of itself, where it burns", () => {
  const its = studio();
  markTip(its, "pyranda", { x: 10, y: 20 }, 1, 1);
  const [light] = flamesOf(its),
    [{ x, y, half }] = its.tips;
  expect(light.power).toBe(1);
  expect(light.x).toBe(x);
  expect(light.y).toBeLessThan(y);
  // (Half of a light's reach is still half as bright.)
  expect(light.reach).toBeGreaterThan(4 * half);
});
it("a bead lights nothing, nor does a flame lit after the shade itself", () => {
  const its = studio();
  markTip(its, "voltkit", { x: 0, y: 0 }, 1);
  markTip(its, "pyranda", { x: 0, y: 0 }, 0.42, 0);
  expect(its.tips).toHaveLength(2);
  const [{ y }] = its.tips.slice(1),
    lights = flamesOf(its);
  expect(lights).toHaveLength(1);
  expect(lights[0].y).toBeGreaterThan(y);
});
it("one that has drawn in lights the end of its tail too, warm", () => {
  const its = studio();
  markTip(its, "pyranda", { x: 10, y: 20 }, 0.42, 1);
  const [{ y }] = its.tips,
    [, under] = flamesOf(its);
  expect(under.y).toBeGreaterThan(y);
  expect(under.power).toBeGreaterThan(0.1);
  expect(under.color[0]).toBeGreaterThan(2 * under.color[2]);
});
