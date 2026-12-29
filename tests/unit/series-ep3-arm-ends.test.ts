import { expect, test } from "vitest";
import {
  endsInSight,
  type Shown,
} from "../../scripts/series/episodes/ep3/cast/ends-in-sight";

const spots = (...runs: [Shown, number][]) =>
  runs.flatMap(([shown, many]) => Array<Shown>(many).fill(shown));

test("a forearm's round end on a lid is seen", () => {
  expect(endsInSight(spots(["arm", 10], ["other", 30]))).toBe(true);
});
test("an arm that runs on into its body is right", () => {
  expect(endsInSight(spots(["arm", 40]))).toBe(false);
  expect(endsInSight(spots(["arm", 10], ["body", 30]))).toBe(false);
});
test("an arm that goes behind something is right", () => {
  // Its elbow is out of sight, or it is hidden only further on.
  expect(endsInSight(spots(["other", 40]))).toBe(false);
  expect(endsInSight(spots(["arm", 30], ["other", 10]))).toBe(false);
});
