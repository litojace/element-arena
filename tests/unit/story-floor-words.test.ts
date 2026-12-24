import { describe, expect, it } from "vitest";
import { shownUnder } from "../../apps/client/src/story/floor/floor-words";

const words = { left: 300, top: 5, right: 500, bottom: 50 };
const plate = (left: number, top: number) => ({
  left,
  top,
  right: left + 60,
  bottom: top + 14,
});

describe("a name under a floor game's bare words", () => {
  it("is gone where it meets them, on either side of an edge", () => {
    for (const top of [0, 20, 45, 50])
      for (const left of [245, 370, 495])
        expect(shownUnder(plate(left, top), words), `${left},${top}`).toBe(0);
  });
  it("shows whole beside them, and a little way under them", () => {
    expect(shownUnder(plate(230, 20), words)).toBe(1);
    expect(shownUnder(plate(510, 20), words)).toBe(1);
    expect(shownUnder(plate(370, 70), words)).toBe(1);
  });
  it("fades as it slides under, never at once", () => {
    let was = 1;
    for (let top = 70; top >= 40; top--) {
      const shows = shownUnder(plate(370, top), words);
      expect(was - shows).toBeLessThan(0.1);
      was = shows;
    }
    expect(was).toBe(0);
  });
  it("shows before the words were ever measured", () => {
    expect(shownUnder(plate(370, 20), undefined)).toBe(1);
  });
});
