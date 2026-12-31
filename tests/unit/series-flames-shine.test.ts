/** A flame lights itself, whatever shade is laid over the picture; a bead, or a
 *  flame that ducks in the dark, does not (scripts/series/engine/tip-lights.ts). */
import { expect, it, vi } from "vitest";
import type { Studio } from "../../scripts/series/engine/studio";
import { flamesOf, markTip } from "../../scripts/series/engine/tip-lights";

vi.mock("../../scripts/series/engine/figures", () => ({}));

/** A studio whose pen is twice as large, 100 to the right and 50 down, over a
 *  picture that is all of one color until somebody is drawn over it. */
function studio() {
  let color = 200;
  const its = {
    c: {
      getTransform: () => ({ a: 2, b: 0, c: 0, d: 2, e: 100, f: 50 }),
      getImageData: (_x: number, _y: number, wide: number, tall: number) => ({
        data: new Uint8ClampedArray(4 * wide * tall).fill(color),
      }),
    },
    tips: [],
  } as unknown as Studio;
  return { its, coverIt: () => void (color = 90) };
}
const FULL = { shines: 1, small: 0 } as const;

it("a flame that shines is a light over all of itself, where it burns", () => {
  const { its } = studio();
  markTip(its, "pyranda", { x: 10, y: 20 }, 1, FULL);
  const [light] = flamesOf(its),
    [{ x, y, half }] = its.tips;
  expect(light.power).toBe(1);
  expect(light.x).toBe(x);
  expect(light.y).toBeLessThan(y);
  // (Half of a light's reach is still half as bright.)
  expect(light.reach).toBeGreaterThan(4 * half);
});
it("a bead lights nothing, nor does a flame lit after the shade itself", () => {
  const { its } = studio();
  markTip(its, "voltkit", { x: 0, y: 0 }, 0.9);
  markTip(its, "pyranda", { x: 0, y: 0 }, 0.42, { shines: 0, small: 0.58 });
  expect(its.tips).toHaveLength(2);
  const [{ y }] = its.tips.slice(1),
    lights = flamesOf(its);
  expect(lights).toHaveLength(1);
  expect(lights[0].y).toBeGreaterThan(y);
});
it("one that has drawn in lights the end of its tail too, warm", () => {
  const { its } = studio();
  markTip(its, "pyranda", { x: 10, y: 20 }, 0.42, { shines: 1, small: 0.58 });
  const [{ y }] = its.tips,
    [, under] = flamesOf(its);
  expect(under.y).toBeGreaterThan(y);
  expect(under.power).toBeGreaterThan(0.1);
  expect(under.color[0]).toBeGreaterThan(2 * under.color[2]);
});
it("one behind somebody doesn't shine through", () => {
  const { its, coverIt } = studio();
  markTip(its, "pyranda", { x: 10, y: 20 }, 0.42, { shines: 1, small: 0.58 });
  expect(flamesOf(its)).toHaveLength(2);
  coverIt();
  expect(flamesOf(its)).toEqual([]);
});
