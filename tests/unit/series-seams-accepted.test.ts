/** Where two stretches may meet a little apart
 *  (scripts/series/episodes/ep1/seams-accepted.ts). */
import { expect, test } from "vitest";
import { seamAccepted } from "../../scripts/series/episodes/ep1/seams-accepted";

test("one seam is let stand, by no more than was looked at", () => {
  expect(seamAccepted(4.9, 0, 0.026)).toBe(true);
  expect(seamAccepted(4.9, 0, 0.05)).toBe(false);
  expect(seamAccepted(4.9, 1, 0.026)).toBe(false);
  expect(seamAccepted(8.3, 0, 0.026)).toBe(false);
});
