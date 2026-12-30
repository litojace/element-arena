/** Limbs covered on purpose (scripts/series/episodes/ep1/order-accepted.ts). */
import { expect, test } from "vitest";
import { coveredOnPurpose } from "../../scripts/series/episodes/ep1/order-accepted";

test("one arm of one of them is let be covered, there and nowhere else", () => {
  expect(coveredOnPurpose(80, "pyranda", "armL folded in")).toBeTruthy();
  expect(coveredOnPurpose(80, "voltkit", "armL folded in")).toBeUndefined();
  expect(coveredOnPurpose(80, "pyranda", "armR folded in")).toBeUndefined();
  expect(coveredOnPurpose(90, "pyranda", "armL folded in")).toBeUndefined();
});
