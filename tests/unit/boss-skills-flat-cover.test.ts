// The boss films' own measure of flat color (scripts/boss-skills/flat-cover.ts).
import { describe, expect, it } from "vitest";
import {
  COMMAND,
  numbersAfter,
} from "../../apps/client/src/graphics-list/commands";
import { flatCover } from "../../scripts/boss-skills/flat-cover";

const view = { x: 100, y: 0, width: 200, height: 100 },
  color = [7, 0xffffff, 1];
describe("how much of the screen flat color covers", () => {
  it("counts a wash over the whole court as one screen, whatever lies outside", () => {
    expect(flatCover([...color, 3, 0, 0, 1600, 900], view)).toBeCloseTo(1);
  });
  it("adds up what is drawn over itself, and skips what can't be seen", () => {
    const half = [3, 100, 0, 100, 100];
    expect(flatCover([...color, ...half, ...half], view)).toBeCloseTo(1);
    expect(flatCover([7, 0, 0.01, ...half], view)).toBe(0);
  });
  it("counts a circle, a line and a hole in a wash", () => {
    const circle = [1, 0, 200, 50, 20, 0, Math.PI * 2, 0, 0, 8];
    expect(flatCover([...color, ...circle], view)).toBeCloseTo(
      (Math.PI * 400) / 20000,
      2,
    );
    const line = [6, 10, 0, 1, 1, 5, 100, 50, 4, 300, 50, 9];
    expect(flatCover(line, view)).toBeCloseTo(0.1);
    // Round the view, in to a square clearing, round it, and back out.
    const outline = [
      [100, 0],
      [300, 0],
      [300, 100],
      [100, 100],
      [100, 0],
      [150, 25],
      [150, 75],
      [250, 75],
      [250, 25],
      [150, 25],
    ].flatMap(([x, y], i) => [i ? 4 : 5, x, y]);
    expect(flatCover([...color, 1, ...outline, 2, 8], view)).toBeCloseTo(0.75);
  });
  it("counts the game's own filled ellipse (graphics-list/commands.ts)", () => {
    const ellipse = [COMMAND.FILL_ELLIPSE, 200, 50, 60, 20, 64];
    expect(flatCover([...color, ...ellipse], view)).toBeCloseTo(
      (Math.PI * 60 * 20) / 20000,
      2,
    );
  });
  it("counts a path given in one command, filled and drawn round", () => {
    const box = [4, 1, ...[120, 20], ...[220, 20], ...[220, 70], ...[120, 70]];
    expect(
      flatCover([...color, COMMAND.FILL_POINTS, ...box], view),
    ).toBeCloseTo(5000 / 20000);
    const line = [COMMAND.LINE_STYLE, 2, 0xffffff, 1];
    expect(
      flatCover([...line, COMMAND.STROKE_POINTS, ...box], view),
    ).toBeCloseTo((300 * 2) / 20000);
  });
  it("counts the outline of an ellipse, and a band by its stations", () => {
    const line = [COMMAND.LINE_STYLE, 4, 0xffffff, 1],
      ring = [COMMAND.STROKE_ELLIPSE, 200, 50, 20, 20, 64];
    expect(flatCover([...line, ...ring], view)).toBeCloseTo(
      (Math.PI * 40 * 4) / 20000,
      2,
    );
    // Two stretches of a ribbon 20 px high, 50 px long each.
    const band = [
      [COMMAND.FILL_BAND, 3],
      [120, 40, 120, 60],
      [170, 40, 170, 60],
      [220, 40, 220, 60],
    ].flat();
    expect(flatCover([...color, ...band], view)).toBeCloseTo(2000 / 20000);
  });
  it("knows the length of every command the game has", () => {
    // One of each, with as many zeros as it takes: none may throw.
    for (const what of Object.values(COMMAND)) {
      const numbers = numbersAfter([what, 0], 0);
      expect(numbers, `command ${what}`).toBeDefined();
      expect(() =>
        flatCover([what, ...Array<number>(numbers!).fill(0)], view),
      ).not.toThrow();
    }
  });
  it("follows a layer that is moved, turned and scaled", () => {
    const turned = [14, 16, 200, 50, 18, Math.PI / 2, 17, 2, 2],
      square = [3, -10, -10, 20, 20];
    expect(
      flatCover([...color, ...turned, ...square, 15, ...square], view),
    ).toBeCloseTo(1600 / 20000);
  });
});
