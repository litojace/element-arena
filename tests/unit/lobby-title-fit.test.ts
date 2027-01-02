import { describe, expect, it } from "vitest";
import {
  titleFit,
  titleSpan,
  tooLong,
  type TitleWidth,
} from "../../apps/client/src/lobby/title-fit";

const at = (px: number, room: number) => ({ px, air: 3, room });
/** Titles that wide, left to right, with icons or without. */
const iconed = (...words: number[]): TitleWidth[] =>
  words.map((w) => ({ words: w, icon: 1 }));
const bare = (...words: number[]): TitleWidth[] =>
  words.map((w) => ({ words: w, icon: 0 }));

describe("the size of the Lobby's titles", () => {
  it("keeps full letters and the largest icons where there is room", () => {
    expect(titleFit(iconed(90), at(13, 400))).toEqual({
      letters: 1,
      badge: 2.7,
    });
  });
  it("shrinks the icons before the letters", () => {
    const fit = titleFit(iconed(90), at(13, 130));
    expect(fit.letters).toBe(1);
    expect(fit.badge).toBeLessThan(2.7);
  });
  it("shrinks the letters, never the icons until they can't be named", () => {
    const fit = titleFit(iconed(90), at(13, 112));
    expect(fit.letters).toBeLessThan(1);
    expect(titleFit(iconed(300), at(10, 60)).badge).toBe(1.6);
  });
  it("gives every title of a row its room, for everybody", () => {
    for (const room of [110, 120, 130, 150, 200, 300]) {
      const row = iconed(40, 88, 61),
        fit = titleFit(row, at(11, room)),
        [a, b, c] = row.map((title) => titleSpan(title, fit, at(11, room)));
      expect(b).toBeLessThanOrEqual(1.16 * room);
      expect(a + b).toBeLessThanOrEqual(2 * room);
      expect(b + c).toBeLessThanOrEqual(2 * room);
    }
  });
  it("never goes under 9 px, however little room there is", () => {
    for (const px of [9, 10, 11, 13])
      expect(
        titleFit(iconed(300), at(px, 60)).letters * px,
      ).toBeGreaterThanOrEqual(9);
  });
  it("gives a title without icons their room for its letters", () => {
    expect(titleFit(bare(128), at(11, 130)).letters).toBe(1);
    expect(titleFit(iconed(128), at(11, 130)).letters).toBeLessThan(1);
  });
  it("lets a long title reach into the room short neighbors leave", () => {
    const place = at(10, 110);
    expect(tooLong(bare(60, 130, 60), place)).toEqual([]);
    expect(tooLong(bare(60, 150, 60), place)).toEqual([1]);
    // Two long ones side by side stay in their own.
    expect(tooLong(bare(130, 130, 60), place)).toEqual([0, 1]);
    expect(tooLong(bare(120, 120, 120), place)).toEqual([]);
  });
  it("counts two icons and their air", () => {
    const place = at(10, 110);
    expect(tooLong(iconed(80, 80), place)).toEqual([]);
    expect(tooLong(iconed(95, 95), place)).toEqual([0, 1]);
  });
});
