import { describe, expect, it } from "vitest";
import {
  fitsOneLine,
  titleFit,
  type TitleWidth,
} from "../../apps/client/src/lobby/title-fit";

/** What the widest title takes at a fit. */
const width = (
  words: number[],
  px: number,
  air: number,
  { letters, badge }: { letters: number; badge: number },
) => letters * (Math.max(...words) + 2 * badge * px) + 2 * air;

/** Titles that wide, with icons. */
const iconed = (...words: number[]): TitleWidth[] =>
  words.map((w) => ({ words: w, icons: true }));

describe("the size of the Lobby's titles", () => {
  it("keeps full letters and the largest icons where there is room", () => {
    expect(titleFit(iconed(90), 13, 3, 400)).toEqual({
      letters: 1,
      badge: 2.7,
    });
  });
  it("shrinks the icons before the letters", () => {
    const fit = titleFit(iconed(90), 13, 3, 150);
    expect(fit.letters).toBe(1);
    expect(fit.badge).toBeLessThan(2.7);
  });
  it("shrinks the letters before the icons lose their shape", () => {
    const fit = titleFit(iconed(90), 13, 3, 130);
    expect(fit.letters).toBeLessThan(1);
    expect(fit.badge).toBeGreaterThanOrEqual(1.6);
  });
  it("fits the widest title of the row, for everybody", () => {
    for (const room of [110, 120, 130, 150, 200, 300]) {
      const words = [40, 88, 61];
      expect(
        width(words, 11, 3, titleFit(iconed(...words), 11, 3, room)),
      ).toBeLessThanOrEqual(room);
    }
  });
  it("never goes under 9 px, however little room there is", () => {
    for (const px of [9, 10, 11, 13])
      expect(
        titleFit(iconed(300), px, 3, 60).letters * px,
      ).toBeGreaterThanOrEqual(9);
  });
  it("gives a title without icons their room for its letters", () => {
    const bare = [{ words: 128, icons: false }];
    expect(titleFit(bare, 11, 3, 130).letters).toBe(1);
    expect(titleFit(iconed(128), 11, 3, 130).letters).toBeLessThan(1);
  });
  it("keeps a title on one line down to the smallest size, then parts it", () => {
    const bare = (words: number) => ({ words, icons: false });
    expect(fitsOneLine(bare(122), 10, 3, 110)).toBe(true);
    expect(fitsOneLine(bare(123), 10, 3, 110)).toBe(false);
    // Two icons and their air take their share.
    expect(fitsOneLine(iconed(80)[0], 10, 3, 110)).toBe(true);
    expect(fitsOneLine(iconed(95)[0], 10, 3, 110)).toBe(false);
  });
});
