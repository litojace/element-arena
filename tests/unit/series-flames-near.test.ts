/** Where a flame may come near its own body, and which quick move a stretch is
 *  in (scripts/series/episodes/ep1). */
import { expect, test } from "vitest";
import { flameNear } from "../../scripts/series/episodes/ep1/flames-near";
import { quickMoveOf } from "../../scripts/series/episodes/ep1/quick-moves";

test("a flame is let near its body there, and no nearer than seen", () => {
  expect(flameNear("pyranda", { from: 18.27, to: 18.33 }, 27.2)).toBeTruthy();
  expect(flameNear("pyranda", { from: 18.27, to: 18.33 }, 30)).toBeUndefined();
  expect(flameNear("pyranda", { from: 50, to: 50.2 }, 27.2)).toBeUndefined();
  // (Nearer by so little it is still clear, wherever he is.)
  expect(flameNear("pyranda", { from: 50, to: 50.2 }, 3)).toBeTruthy();
});
test("a quick move is one's own, and the whole stretch is in it", () => {
  expect(quickMoveOf("voltkit", { from: 2.9, to: 2.97 })).toBeTruthy();
  expect(quickMoveOf("pyranda", { from: 2.9, to: 2.97 })).toBeUndefined();
  expect(quickMoveOf("voltkit", { from: 2.9, to: 5 })).toBeUndefined();
});
