import { expect, test } from "vitest";
import { APART, differs } from "../../scripts/instagram/reels-2-0/differs";

const WIDTH = 10;
const plain = () => new Uint8Array(3 * WIDTH * 10).fill(100);
/** A plain picture with one other pixel. */
const spotted = (x: number, y: number, by: number) => {
  const picture = plain();
  picture[3 * (y * WIDTH + x) + 1] += by;
  return picture;
};

test("a change is told by where it lies", () => {
  const round = [{ x: 2, y: 2, r: 1.5 }];
  expect(differs(plain(), spotted(2, 3, 90), WIDTH, round)).toEqual({
    outside: 0,
    inside: 0.01,
  });
  expect(differs(plain(), spotted(8, 8, 90), WIDTH, round)).toEqual({
    outside: 0.01,
    inside: 0,
  });
});

test("a film's grain is no change", () => {
  expect(differs(plain(), spotted(5, 5, APART), WIDTH, [])).toEqual({
    outside: 0,
    inside: 0,
  });
});

test("pictures of two sizes are refused", () => {
  expect(() => differs(plain(), new Uint8Array(30), WIDTH, [])).toThrow(
    /300 and 30 bytes/,
  );
});
