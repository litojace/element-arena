import { describe, expect, it, vi } from "vitest";
import { towelShape } from "../../scripts/series/episodes/ep3/props/towel";

vi.mock("phaser", () => ({ default: {} }));

const LIES = { pressed: 0, aside: 0, ends: 0 };
const SHAPES = {
  "at rest": LIES,
  pressed: { ...LIES, pressed: 1 },
  "rubbed aside": { pressed: 1, aside: 2.2, ends: -3.4 },
};
describe("episode 3: the towel on Voltkit's head", () => {
  it.each(Object.entries(SHAPES))("%s: it is one piece of cloth", (_, how) => {
    const { outer, right, brow, left } = towelShape(how);
    expect(right[0]).toEqual(outer.at(-1));
    expect(brow[0]).toEqual(right.at(-1));
    expect(left[0]).toEqual(brow.at(-1));
    expect(outer[0]).toEqual(left.at(-1));
  });
  it.each(Object.entries(SHAPES))("%s: it is thick on the crown", (_, how) => {
    const { outer, brow } = towelShape(how),
      top = Math.max(...outer.slice(3, 7).map(([, y]) => y)),
      edge = Math.min(...brow.map(([, y]) => y));
    expect(edge - top).toBeGreaterThan(3);
  });
  it("goes down on the crown under a pat, and its ends stay as long", () => {
    const [rest, pressed] = [LIES, SHAPES.pressed].map(towelShape);
    expect(pressed.outer[5][1]).toBeGreaterThan(rest.outer[5][1] + 2);
    expect(pressed.right[1][1]).toBeCloseTo(rest.right[1][1], 1);
  });
  it("hands send the crown, and the ends come by themselves", () => {
    const rest = towelShape(LIES),
      sent = towelShape({ ...LIES, aside: 2 }),
      after = towelShape({ ...LIES, ends: 2 });
    expect(sent.outer[5][0] - rest.outer[5][0]).toBeCloseTo(2, 1);
    expect(sent.right[1][0]).toBeCloseTo(rest.right[1][0], 0);
    expect(after.outer[5][0]).toBeCloseTo(rest.outer[5][0], 1);
    expect(after.right[1][0] - rest.right[1][0]).toBeGreaterThan(1.5);
  });
});
