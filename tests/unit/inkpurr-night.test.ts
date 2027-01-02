/** The night over the Lantern Yard in "Lights On": how it comes and goes. */
import { describe, expect, it } from "vitest";
import {
  DARK_IN,
  STRIPS,
  followNight,
  nightOver,
} from "../../apps/client/src/story/keepers/inkpurr-night";

const FRAME = 1 / 60;
/** A yard, run on frame by frame; each frame's share of the night. */
function yard() {
  const key = {};
  let clock = 100,
    fight = 0;
  return {
    key,
    run(dark: boolean, seconds: number) {
      const seen: number[] = [];
      for (let t = 0; t < seconds; t += FRAME)
        seen.push(followNight(key, dark, (clock += FRAME), (fight += FRAME)));
      return seen;
    },
    anew: () => void (fight = 0),
  };
}
/** The most it changes from one frame to the next. */
const jump = (seen: number[]) =>
  Math.max(...seen.slice(1).map((v, i) => Math.abs(v - seen[i]!)));

describe("Inkpurr's story night", () => {
  it("falls and lifts over its own moment, with no jump", () => {
    const y = yard(),
      seen = [...y.run(false, 1), ...y.run(true, 2), ...y.run(false, 2)];
    expect(Math.max(...seen)).toBe(1);
    expect(seen.at(-1)).toBe(0);
    expect(jump(seen)).toBeLessThan(0.03);
  });
  it("turns back from however dark it is", () => {
    const y = yard(),
      seen = [
        ...y.run(true, DARK_IN / 2),
        ...y.run(false, DARK_IN / 4),
        ...y.run(true, DARK_IN),
      ];
    expect(jump(seen)).toBeLessThan(0.03);
    expect(nightOver(y.key)).toBe(1);
  });
  it("is gone from the first frame of a fight begun anew in the dark", () => {
    const y = yard();
    y.run(true, 2);
    y.anew();
    expect(Math.max(...y.run(false, 0.5))).toBe(0);
  });
  it("covers all round the floor, no place twice", () => {
    for (let x = -995; x < 2600; x += 13)
      for (let y = -695; y < 1600; y += 11) {
        const over = STRIPS.filter(
          ([left, top, wide, tall]) =>
            x >= left && x < left + wide && y >= top && y < top + tall,
        );
        if (over.length !== 1)
          throw new Error(`${over.length} strips over ${x}, ${y}`);
      }
  });
});
