import { describe, expect, it } from "vitest";
import {
  cycleColour,
  mixColour,
} from "../../apps/client/src/animation/colour-cycle";

// Blinks fade (owner, 16 Dec): a colour cycle blends, never swaps in a frame.

const channels = (c: number) => [(c >> 16) & 0xff, (c >> 8) & 0xff, c & 0xff];
const distance = (a: number, b: number) =>
  Math.max(...channels(a).map((x, i) => Math.abs(x - channels(b)[i])));

describe("colour cycles", () => {
  it("mixes two colours channel by channel", () => {
    expect(mixColour(0x000000, 0xffffff, 0)).toBe(0x000000);
    expect(mixColour(0x000000, 0xffffff, 1)).toBe(0xffffff);
    expect(mixColour(0xff0000, 0x0000ff, 0.5)).toBe(0x800080);
  });

  it("holds each colour, then blends into the next with no jump", () => {
    const prism = [0xff5fa2, 0x5fd8ff, 0xffd65b];
    expect(cycleColour(prism, 0.2)).toBe(0xff5fa2);
    expect(cycleColour(prism, 1)).toBe(0x5fd8ff);
    expect(cycleColour(prism, 3)).toBe(0xff5fa2);
    // Two steps a second drawn at 60 fps: no frame changes a channel by
    // more than a fifth of its range (a swap is the whole range at once).
    let most = 0;
    for (let f = 1; f <= 360; f++)
      most = Math.max(
        most,
        distance(cycleColour(prism, f / 30), cycleColour(prism, (f - 1) / 30)),
      );
    expect(most).toBeLessThan(51);
    expect(cycleColour(prism, -0.5)).toBe(cycleColour(prism, 2.5));
  });
});
