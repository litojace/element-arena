import { describe, expect, it } from "vitest";
import {
  BOX_ALONE,
  THE_BOX_ALONE,
} from "../../scripts/series/episodes/ep1/the-box-alone";
import { NINE, NINE_IT_IS } from "../../scripts/series/episodes/ep1/nine";
import { SITS } from "../../scripts/series/episodes/ep1/the-road";
import { PEEK, PEEKING } from "../../scripts/series/episodes/ep1/peeking";
import { SLOTH_TIME } from "../../scripts/series/episodes/ep1/sloth-time";
import { cameraAt } from "../../scripts/series/engine/camera";
import { streakAt, type Dash } from "../../scripts/series/props/streak";

/** How far to each side of a sitting champion's middle its outline goes. */
const HALF = 62;
const FRAME_WIDE = 1080;

describe("whoever was there stays, or is seen to go", () => {
  it("from the wide picture of the three on, each is whole in it or wholly past its edge", () => {
    for (let t = NINE.all; t < NINE_IT_IS.seconds; t += 1 / 30) {
      const { x, zoom } = cameraAt(t, NINE_IT_IS.camera),
        half = FRAME_WIDE / zoom / 2;
      for (const [id, at] of Object.entries(SITS)) {
        const off = Math.abs(at.x - x),
          whole = off + HALF <= half,
          outside = off - HALF - 20 >= half;
        expect(whole || outside, `${id} at ${t.toFixed(2)}`).toBe(true);
      }
    }
  });
  it("the box on the road, and the ear on the lid, are one picture each", () => {
    expect(SLOTH_TIME.cuts).toEqual([]);
    expect(PEEKING.cuts).toEqual([PEEK.toEar]);
  });
});

describe("the streak out of the door", () => {
  const dash: Dash = {
    from: BOX_ALONE.dashes[0],
    to: BOX_ALONE.dashes[1],
    by: [
      { x: 0, y: 100 },
      { x: 10, y: 70 },
      { x: 10, y: 30 },
      { x: 0, y: 0 },
    ],
    wide: [20, 10],
    ...{ color: "#fff", shine: "#fff", ink: "#000" },
  };
  it("is gone by the cut, and none is there before it", () => {
    expect(THE_BOX_ALONE.seconds).toBe(dash.to);
    expect(streakAt(dash, dash.from)).toEqual([]);
    expect(streakAt(dash, dash.to)).toEqual([]);
  });
  it("goes one way, thin behind and thick in front", () => {
    const middle = streakAt(dash, (dash.from + dash.to) / 2);
    expect(middle[0].half).toBe(0);
    expect(middle.at(-1)!.half).toBeGreaterThan(5);
    for (const [i, { y }] of middle.entries())
      if (i) expect(y).toBeLessThan(middle[i - 1].y);
  });
});
