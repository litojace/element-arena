/** One nut, one size: held, thrown or lying about, it is as big as those in the
 *  bag (scripts/series/props/nut-size.ts). */
import { describe, expect, it, vi } from "vitest";

vi.mock("../../scripts/series/engine/paint", () => ({
  rasterize: async (name: string) => name,
  put: (c: { put(name: string): void }, name: string) => c.put(name),
}));
vi.mock("../../scripts/series/props/built-arm", () => ({
  drawBuiltArm: () => {},
}));
import type { BentArm } from "../../scripts/series/engine/arms";
import { OFFERED_NUT } from "../../scripts/series/engine/arm-poses";
import { ART_IN_RIG } from "../../scripts/series/engine/rig-size";
import { onPaw, paintArms, topOfHeld } from "../../scripts/series/props/arms";
import {
  IN_BAG,
  nutScale,
  ON_ITS_OWN,
  sizeOfNut,
} from "../../scripts/series/props/nut-size";

/** A canvas that notes how large each picture is put on it. */
function noting() {
  const nuts: number[] = [];
  let scale = 1;
  const before: number[] = [];
  const c = {
    save: () => void before.push(scale),
    restore: () => void (scale = before.pop()!),
    scale: (x: number) => void (scale *= x),
    put: (name: string) => void (name === "one nut" && nuts.push(scale)),
    ...{ translate() {}, rotate() {}, beginPath() {}, ellipse() {}, fill() {} },
  };
  return { nuts, c: c as unknown as CanvasRenderingContext2D };
}
const SIZE = 2.1;
const bent = { paw: { x: 0, y: 0 }, wide: 14, size: SIZE } as BentArm;
const built = {} as Parameters<
  Awaited<ReturnType<typeof paintArms>>["draw"]
>[2];

describe("a nut on its own", () => {
  const own = sizeOfNut(ON_ITS_OWN),
    inBag = sizeOfNut(IN_BAG);
  it("is as wide and as high as one in the bag, within 5%", () => {
    expect((own.wide * nutScale(1)) / inBag.wide).toBeCloseTo(1, 1);
    for (const side of ["wide", "high"] as const)
      expect(
        Math.abs((own[side] * nutScale(1)) / inBag[side] - 1),
      ).toBeLessThan(0.05);
  });
  it("has that one size held, in the air and lying there", async () => {
    const arms = await paintArms(),
      { c, nuts } = noting(),
      bag = SIZE * ART_IN_RIG;
    arms.draw(c, bent, { ...built, nut: OFFERED_NUT });
    arms.flyingNut(c, { x: 0, y: 0 }, bag, 1);
    arms.nut(c, { x: 0, y: 0, lifted: 9 }, bag);
    expect(nuts).toEqual([nutScale(bag), nutScale(bag), nutScale(bag)]);
  });
});
describe("a nut on a paw", () => {
  it("lies on its upper edge, over its middle, and shows both toe creases", () => {
    const { x, y } = onPaw(bent.paw, bent.wide, OFFERED_NUT);
    // (In the paw's edge, not over it; and not down over its middle.)
    expect(y).toBeGreaterThan(-bent.wide / 2);
    expect(y).toBeLessThan(-bent.wide / 4);
    expect(Math.abs(x)).toBeLessThan(bent.wide / 4);
  });
  it("smells from its top", () => {
    const foot = onPaw(bent.paw, bent.wide, OFFERED_NUT),
      top = topOfHeld(bent, OFFERED_NUT);
    expect(top.x).toBe(foot.x);
    expect(foot.y - top.y).toBeGreaterThan(10);
  });
});
