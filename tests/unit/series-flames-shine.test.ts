/** A tail's flame shines by itself, whatever shade is laid over the picture, and
 *  its light doesn't fall on who is before it (scripts/series/engine/
 *  flame-light.ts, still-seen.ts); a bead lights nothing. */
import { expect, it, vi } from "vitest";
import type { Studio } from "../../scripts/series/engine/studio";
import { stillSeen } from "../../scripts/series/engine/still-seen";
import { movedTail } from "../../scripts/series/engine/tail-moves";
import {
  beadsOf,
  flamesOf,
  markTip,
} from "../../scripts/series/engine/tip-lights";
import { THE_EYE_TAILS } from "../../scripts/series/episodes/ep1/tails";

vi.mock("../../scripts/series/engine/figures", () => ({}));
/** Canvases that hold a size and no picture. */
vi.mock("../../scripts/series/engine/paint", () => ({
  newCanvas: (width: number, height: number) => ({
    canvas: { width, height },
    c: {
      canvas: { width, height },
      clearRect: () => {},
      drawImage: () => {},
      getImageData: () => ({ data: new Uint8ClampedArray(4) }),
      createImageData: () => ({ data: new Uint8ClampedArray(4) }),
      ...Object.fromEntries(
        ["putImageData", "save", "restore", "setTransform", "translate"].map(
          (name) => [name, () => {}],
        ),
      ),
    },
  }),
}));

/** A studio whose pen is twice as large, 100 to the right and 50 down. */
const studio = () =>
  ({
    c: {
      canvas: {},
      getTransform: () => ({ a: 2, b: 0, c: 0, d: 2, e: 100, f: 50 }),
    },
    tips: [],
  }) as unknown as Studio;
const flame = (shines: number, small: number) => ({
  ...{ shines, small, draw: () => {} },
});
const lightsOf = (its: Studio) => flamesOf(its).flatMap((it) => it.lights);

it("a flame that shines lights what is about it, faintly and warm", () => {
  const its = studio();
  markTip(its, "pyranda", { x: 10, y: 20 }, 1, { flame: flame(1, 0) });
  const [light, ...more] = lightsOf(its),
    [{ x, y, half }] = its.tips;
  expect(more).toEqual([]);
  expect(light).toMatchObject({ x, y });
  expect(light.reach).toBeGreaterThan(4 * half);
  expect(light.color[0]).toBeGreaterThan(2 * light.color[2]);
  expect(light.power).toBeGreaterThan(0.1);
  // (More would take the night off the ground there, and leave it gray.)
  expect(light.power).toBeLessThan(0.5);
});
it("a bead lights nothing", () => {
  const its = studio();
  markTip(its, "voltkit", { x: 0, y: 0 }, 0.9);
  expect(its.tips).toHaveLength(1);
  expect(flamesOf(its)).toEqual([]);
});
const shiningBead = () => ({
  ...{ glow: {} as HTMLCanvasElement, ball: () => {}, cap: () => {} },
});
it("a bead that shines by itself lights nothing either", () => {
  const its = studio();
  markTip(its, "voltkit", { x: 0, y: 0 }, 1, { bead: shiningBead() });
  expect(flamesOf(its)).toEqual([]);
  expect(beadsOf(its).map(({ lights }) => lights)).toEqual([[]]);
});
it("what is before a bead is asked before a shade goes over the picture", () => {
  const its = studio();
  markTip(its, "voltkit", { x: 0, y: 0 }, 1, { bead: shiningBead() });
  const [bead] = beadsOf(its);
  expect(() => bead.lift()).toThrow(/what is before it/);
  bead.settle();
  expect(() => bead.lift()).not.toThrow();
});
it("Voltkit's bead stays lit under the last scene's cloud, to its end", () => {
  for (const t of [1, 2.3, 4.3, 5.5, 9, 18]) {
    const { lit = 1, shines } = movedTail(THE_EYE_TAILS.voltkit, t);
    expect({ t, lit, shines }).toEqual({ t, lit: 1, shines: true });
  }
});
it("one that has drawn in lights the pale end of its tail too", () => {
  const its = studio();
  markTip(its, "pyranda", { x: 10, y: 20 }, 0.42, { flame: flame(0, 0.58) });
  const [under, ...more] = lightsOf(its);
  expect(more).toEqual([]);
  expect(under.y).toBeGreaterThan(its.tips[0].y);
  expect(under.power).toBeGreaterThan(0.1);
});

const pixels = (...all: number[][]) =>
  new Uint8ClampedArray(all.flatMap((rgb) => [...rgb, 255]));
const WHOLE = new Uint8ClampedArray([255, 255]);
const CREAM = [255, 250, 224],
  CHEEK = [255, 243, 226],
  FIRE = [255, 209, 84];
it("a spot of the flame is seen whole until something is laid over it", () => {
  const seen = stillSeen(
    WHOLE,
    pixels(CREAM, FIRE),
    pixels(CREAM, [90, 30, 20]),
  );
  expect([...seen]).toEqual([255, 0]);
});
it("a pale cheek before a pale flame hides it", () => {
  const seen = stillSeen(WHOLE, pixels(CREAM, FIRE), pixels(CHEEK, FIRE));
  expect([...seen]).toEqual([0, 255]);
});
it("what was hidden before a shade stays hidden after it", () => {
  const gone = new Uint8ClampedArray([0, 255]),
    shaded = pixels([80, 70, 60], [90, 60, 20]);
  expect([...stillSeen(gone, shaded, shaded)]).toEqual([0, 255]);
});
