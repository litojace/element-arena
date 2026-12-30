import { describe, expect, it } from "vitest";
import { leapsIn } from "../../scripts/series/continuity/by-frame";
import type { View } from "../../scripts/series/continuity/holes";
import type { Standing } from "../../scripts/series/continuity/jumps";

/** A champion is 200 pixels high; spot 0 is the picture's middle. */
const view: View = {
  place: "here",
  lands: ({ x, up }) => ({ x: 540 + 200 * x, y: 1000 - 200 * up, size: 200 }),
};
const shot = (at: (i: number) => Standing | undefined) => ({
  shot: "7",
  frames: Array.from({ length: 10 }, (_, i) => {
    const it = at(i);
    return { view, staged: it ? [it] : [] };
  }),
});
const stands = (x: number, more: Partial<Standing> = {}): Standing => ({
  ...{ who: "voltkit", at: { x, y: 0, up: 0 }, faces: 0 },
  ...more,
});
const told = (at: (i: number) => Standing | undefined) =>
  leapsIn(shot(at)).map(({ frame, what }) => `${frame}: ${what}`);

describe("a leap from one frame to the next", () => {
  it("names one that is elsewhere at once", () => {
    expect(told((i) => stands(i < 5 ? 0 : 0.4))).toEqual(["5: 0.40 away"]);
  });
  it("leaves alone what flies fast, and starts at once", () => {
    expect(told((i) => stands(Math.max(0, i - 4) * 0.4))).toEqual([]);
  });
  it("names who is gone, or there, in the picture only", () => {
    expect(told((i) => (i < 5 ? stands(0) : undefined))).toEqual([
      "5: gone at once",
    ]);
    expect(told((i) => (i < 5 ? undefined : stands(0)))).toEqual([
      "5: there at once",
    ]);
    expect(told((i) => (i < 5 ? stands(9) : undefined))).toEqual([]);
  });
  it("names an arm that snaps, but not where the figure turns", () => {
    const arm = (upper: number) => ({ arms: { armL: { upper, fore: 0 } } });
    expect(told((i) => stands(0, arm(i < 5 ? 0 : 80)))).toEqual([
      "5: armL 80° elsewhere",
    ]);
    expect(
      told((i) => stands(0, i < 5 ? arm(0) : { ...arm(80), faces: 90 })),
    ).toEqual([]);
  });
  it("names another holder and another state", () => {
    const box = (i: number): Standing => ({
      who: "box",
      heldBy: i < 5 ? "voltkit" : "cindrake",
      is: { lid: i < 3 ? "shut" : "open" },
    });
    expect(told(box)).toEqual([
      "3: lid: shut, then open",
      "5: held by voltkit, then held by cindrake",
    ]);
  });
});
