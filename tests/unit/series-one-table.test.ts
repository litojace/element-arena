/** What stands on the room's table stays there from one picture to the next, as
 *  large as it was (scripts/series/episodes/ep1). */
import { expect, test } from "vitest";
import { cameraAt, FRAME, type View } from "../../scripts/series/engine/camera";
import {
  BEATS,
  FIRST_KNOCK,
} from "../../scripts/series/episodes/ep1/first-knock";
import {
  LETTERS_STAND,
  NUT_LIES,
} from "../../scripts/series/episodes/ep1/on-the-table";
import { PEEK, PEEKING } from "../../scripts/series/episodes/ep1/peeking";
import { POST } from "../../scripts/series/props/post-bundle";

const inPicture = ({ x, y, zoom }: View, at: { x: number; y: number }) => ({
  x: (at.x - x) * zoom + FRAME.width / 2,
  y: (at.y - y) * zoom + FRAME.height / 2,
});

test("the wide lens is one and the same before and after the near one", () => {
  const before = cameraAt(BEATS.seconds, FIRST_KNOCK.camera),
    after = cameraAt(PEEK.toEar, PEEKING.camera);
  expect(before.zoom).toBe(after.zoom);
  const [a, b] = [before, after].map((v) => inPicture(v, LETTERS_STAND));
  // (A held camera breathes by a few pixels.)
  expect(Math.abs(a.x - b.x)).toBeLessThan(7);
  expect(Math.abs(a.y - b.y)).toBeLessThan(7);
});

test("the nut lies before the letters' right half, and in the near picture", () => {
  const right = LETTERS_STAND.x + POST.half;
  expect(NUT_LIES.x).toBeGreaterThan(LETTERS_STAND.x);
  expect(NUT_LIES.x).toBeLessThan(right);
  expect(NUT_LIES.y).toBeGreaterThan(LETTERS_STAND.y);
  const near = cameraAt(PEEK.toEar - 0.01, PEEKING.camera);
  expect(inPicture(near, NUT_LIES).x).toBeGreaterThan(40);
});
