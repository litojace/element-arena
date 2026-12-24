import { describe, expect, it } from "vitest";
import { mixColour } from "../../apps/client/src/animation/colour-cycle";
import {
  COURT_FLOOR,
  contrast,
} from "../../apps/client/src/story/floor/floor-contrast";
import {
  EIGHTH_COLOUR,
  NOTE_COLOURS,
  NOTE_LINES,
} from "../../apps/client/src/story/octave/note-colours";
import {
  RING_INK,
  inkedRing,
} from "../../apps/client/src/story/floor/inked-ring";

/** `top` at `alpha` over `under`. */
const over = (top: number, alpha: number, under: number) =>
  mixColour(under, top, alpha);

describe("rings on the root court", () => {
  // In the notes' own colours the violet one stood 1.6:1 from the earth
  // (22 Dec): easy to miss, for a ring that says where to stand.
  it.each(Object.entries(COURT_FLOOR))(
    "every note's ring stands 3:1 from %s, and 4.5:1 from its ink",
    (_, floor) => {
      const ink = over(RING_INK.colour, RING_INK.alpha * 0.8, floor);
      for (const colour of [...NOTE_LINES, EIGHTH_COLOUR]) {
        expect(contrast(colour, floor), colour.toString(16)).toBeGreaterThan(
          2.99,
        );
        expect(
          contrast(over(colour, 0.8, floor), ink),
          colour.toString(16),
        ).toBeGreaterThan(4.5);
      }
    },
  );
  it("keeps the notes' rings apart", () => {
    expect(new Set(NOTE_LINES).size).toBe(NOTE_COLOURS.length);
  });
  it("lays the ink first, wider than the colour", () => {
    const drawn: number[][] = [];
    const g = {
      lineStyle: (...a: number[]) => (drawn.push(a), g),
      strokeEllipse: () => g,
    };
    inkedRing(g as never, {
      x: 0,
      y: 0,
      radius: 40,
      colour: 0xffffff,
      width: 3,
      alpha: 1,
    });
    expect(drawn.map(([, colour]) => colour)).toEqual([
      RING_INK.colour,
      0xffffff,
    ]);
    expect(drawn[0][0]).toBeGreaterThan(drawn[1][0]);
  });
});
