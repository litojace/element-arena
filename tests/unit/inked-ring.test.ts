import { describe, expect, it } from "vitest";
import {
  EIGHTH_COLOUR,
  NOTE_COLOURS,
} from "../../apps/client/src/story/octave/note-colours";
import {
  RING_INK,
  inkedRing,
} from "../../apps/client/src/story/floor/inked-ring";

type Rgb = readonly [number, number, number];
const rgb = (c: number): Rgb => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
/** The root court's floor where they fight, earth and paving, on average. */
const FLOORS: Record<string, Rgb> = {
  earth: [117, 89, 70],
  paving: [118, 93, 74],
};
const over = (top: Rgb, alpha: number, under: Rgb) =>
  top.map((v, i) => v * alpha + under[i] * (1 - alpha)) as unknown as Rgb;
const luminance = (c: Rgb) =>
  c.reduce((sum, v, i) => {
    const s = v / 255;
    const linear = s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    return sum + linear * [0.2126, 0.7152, 0.0722][i];
  }, 0);
const contrast = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("rings on the root court", () => {
  it.each(Object.entries(FLOORS))(
    "every note's ring stands 3:1 from its ink on %s",
    (_, floor) => {
      const ink = over(rgb(RING_INK.colour), RING_INK.alpha * 0.8, floor);
      for (const colour of [...NOTE_COLOURS, EIGHTH_COLOUR])
        expect(
          contrast(over(rgb(colour), 0.8, floor), ink),
          colour.toString(16),
        ).toBeGreaterThan(3);
    },
  );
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
