import { expect, test } from "vitest";
import {
  endsInSight,
  type Shown,
} from "../../scripts/series/episodes/ep3/cast/ends-in-sight";

const spots = (...runs: [Shown, number][]) =>
  runs.flatMap(([shown, many]) => Array<Shown>(many).fill(shown));

test("a forearm's round end on a lid is seen", () => {
  // Shot 40 as it was: over the lid, then behind it, up to the shoulder.
  expect(endsInSight(spots(["arm over box", 22], ["box", 4]))).toBe(true);
  expect(endsInSight(spots(["arm", 22], ["air", 4]))).toBe(true);
});
test("an arm that runs on into its body is right", () => {
  expect(endsInSight(spots(["arm over box", 10], ["arm", 16]))).toBe(false);
  expect(endsInSight(spots(["arm over box", 10], ["body", 16]))).toBe(false);
});
test("an arm that goes behind a box is right", () => {
  expect(endsInSight(spots(["arm", 10], ["box", 16]))).toBe(false);
  expect(endsInSight(spots(["box", 26]))).toBe(false);
});
