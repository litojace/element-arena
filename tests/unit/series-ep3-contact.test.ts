/** Who stands on the floor touches it: the dark line lies on its own soles
 *  (the owner, 30 Dec: they seemed to float). */
import { expect, test } from "vitest";
import {
  solesOf,
  touching,
} from "../../scripts/series/episodes/ep3/roof/contact";

/** A picture from rows of letters: "#" is solid, "." is not. */
const picture = (...rows: string[]) => ({
  width: rows[0].length,
  height: rows.length,
  data: Uint8ClampedArray.from(
    rows.flatMap((row) =>
      [...row].flatMap((it) => [0, 0, 0, it === "#" ? 255 : 0]),
    ),
  ) as ImageData["data"],
});

test("the line is under the feet, not under what hangs higher", () => {
  const soles = solesOf(picture("####", "#..#", "#..#", "#...", "...."), 2);
  expect(soles).toEqual([
    { x: 0, y: 4, touches: 1 },
    { x: 3, y: 3, touches: 0.5 },
  ]);
});
test("nothing there touches nothing", () => {
  expect(solesOf(picture("..", ".."), 2)).toEqual([]);
});
test("what leaves the floor leaves its line", () => {
  expect(touching(0)).toBe(1);
  expect(touching(-0.3)).toBe(1);
  expect(touching(0.1)).toBe(0);
});
test("a told floor is where it is told: a belly that hangs lower moves no floor", () => {
  const mittAndBelly = picture("####", "#.##", "..##", "..##", "....");
  expect(solesOf(mittAndBelly, 1, 2)).toEqual([
    { x: 0, y: 2, touches: 1 },
    { x: 2, y: 4, touches: 1 },
    { x: 3, y: 4, touches: 1 },
  ]);
  expect(solesOf(mittAndBelly, 1).map(({ x }) => x)).toEqual([2, 3]);
});
