import { describe, expect, it } from "vitest";
import { floatOf } from "../../apps/client/src/animation/champion-sits";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import {
  airUnder,
  sizedBox,
} from "../../apps/client/src/story/comic/figure-size";

const order = (more: Partial<PoseOrder>): PoseOrder => ({
  who: "voltkit",
  skin: null,
  pose: "idle",
  at: 1,
  facing: "right",
  shell: false,
  ...more,
});
const DRAWN = { left: -30, right: 30, top: -50, bottom: 22 };
const tall = (box: typeof DRAWN) => box.bottom - box.top;

// Owner, 31 Dec: "ưu tiên kích thước đúng cho tướng": a pose never makes a
// champion bigger or smaller. (On the real drawings: story-comic-sizes.spec.ts.)
describe("the box a spot sizes a figure by", () => {
  it("lifts who floats without making it smaller", () => {
    for (const pose of ["idle", "walk", "sit"] as const) {
      const box = sizedBox(
        DRAWN,
        order({ who: "auralynx", pose, facing: "down" }),
      );
      expect(tall(box), pose).toBe(tall(DRAWN));
      expect(box.bottom - DRAWN.bottom, pose).toBe(floatOf("auralynx"));
    }
  });
  it("sizes who never stands as if it stood on its feet", () => {
    const box = sizedBox(DRAWN, order({ who: "auralynx" }));
    expect(tall(box)).toBeGreaterThan(tall(DRAWN));
    expect(box.bottom - DRAWN.bottom).toBe(floatOf("auralynx"));
  });
  it("leaves who lies down on its line", () => {
    expect(airUnder({ who: "auralynx" })).toBeGreaterThan(0);
    expect(airUnder({ who: "auralynx", tilt: 90 })).toBe(0);
    expect(airUnder({ who: "voltkit" })).toBe(0);
  });
  it("gives a deeper seat its room over the head, and only a seat", () => {
    const sitting = sizedBox(DRAWN, order({ pose: "sit" }));
    expect(tall(sitting)).toBeGreaterThan(tall(DRAWN));
    expect(sitting.bottom).toBe(DRAWN.bottom);
    expect(sizedBox(DRAWN, order({ pose: "sit", tilt: 90 }))).toEqual(DRAWN);
    expect(sizedBox(DRAWN, order({}))).toEqual(DRAWN);
  });
});
