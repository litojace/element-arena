import { describe, expect, it } from "vitest";
import type { View } from "../../scripts/series/continuity/holes";
import type { Standing } from "../../scripts/series/continuity/jumps";
import { flipsIn } from "../../scripts/series/continuity/turns";

const view: View = {
  place: "here",
  lands: ({ x, up }) => ({ x: 540 + 200 * x, y: 1000 - 200 * up, size: 200 }),
};
/** Ten frames of one who turns at the fifth. */
const told = (at: (i: number) => Partial<Standing>) =>
  flipsIn({
    shot: "6",
    frames: Array.from({ length: 10 }, (_, i) => ({
      view,
      staged: [{ who: "pyranda", at: { x: 0, y: 0, up: 0 }, ...at(i) }],
    })),
  }).map(({ frame, what }) => `${frame}: ${what}`);
const side = (i: number) => (i < 5 ? "left" : "right");

describe("a turn from one frame to the next", () => {
  it("names one that flips with its eyes open", () => {
    expect(told((i) => ({ side: side(i) }))).toEqual([
      "5: looks left, then right, its eyes open",
    ]);
  });
  it("lets it turn behind a blink, shut in either frame", () => {
    for (const shutAt of [4, 5])
      expect(
        told((i) => ({ side: side(i), shut: i === shutAt ? 0.8 : 0 })),
      ).toEqual([]);
  });
  it("leaves alone one that is out of the picture", () => {
    expect(told((i) => ({ side: side(i), at: { x: 9, y: 0, up: 0 } }))).toEqual(
      [],
    );
  });
});
