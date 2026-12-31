import { describe, expect, it, vi } from "vitest";
import { flameLights } from "../../scripts/series/episodes/ep2/cast/flames";
import type { Placed } from "../../scripts/series/engine/stage";
import { RIG_TALL, type Studio } from "../../scripts/series/engine/studio";

vi.hoisted(() => vi.stubGlobal("Path2D", class {}));
vi.mock("phaser", () => ({ default: {} }));
vi.mock("../../scripts/series/engine/studio", () => ({ RIG_TALL: 100 }));

/** A tail's tip half a height behind its feet, and as high over them. */
const TIP = { x: -0.5, up: 0.5 };
const studio = {
  tails: { tipOf: () => ({ x: TIP.x * RIG_TALL, y: -TIP.up * RIG_TALL }) },
} as unknown as Studio;
const pyranda = { id: "pyranda", tail: {} } as unknown as Placed;
const AT = { x: 2, y: 1, up: 0 };
const lightOf = (by: number) =>
  flameLights(studio, pyranda, AT, 1, 1, { by, about: 0.5 })[0].at;

describe("the light of a flame at a tail's tip", () => {
  it("is just over the tip of one who stands", () => {
    expect(lightOf(0)).toMatchObject({ x: 1.5 });
    expect(lightOf(0).up).toBeCloseTo(0.57);
  });
  it("goes with its tail when the sheet is laid over", () => {
    // A quarter clockwise: what was behind it is over it.
    expect(lightOf(90).x).toBeCloseTo(2);
    expect(lightOf(90).up).toBeCloseTo(1.07);
  });
});
