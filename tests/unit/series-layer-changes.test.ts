/** A limb that goes from behind a thing to before it, frame by frame
 *  (scripts/series/layer-changes.ts, for check-layers.mts). */
import { expect, test } from "vitest";
import {
  layerOfArm,
  type LimbLayer,
} from "../../scripts/series/engine/limb-layers";
import {
  changeAcceptedAs,
  layerChanges,
} from "../../scripts/series/layer-changes";

const seen = (frame: number, layer: LimbLayer) => ({
  frame,
  limbs: [{ who: "pyranda", limb: "armL" as const, layer }],
});
const NONE = new Set<number>();
const COMES_OVER = [
  seen(586, "as its body"),
  seen(587, "over the table, under the bag"),
  seen(588, "over the table, under the bag"),
];

test("the one frame where an arm comes over the table is found", () => {
  expect(layerChanges(COMES_OVER, NONE)).toEqual([
    {
      ...{ who: "pyranda", limb: "armL", frame: 587 },
      was: "as its body",
      is: "over the table, under the bag",
    },
  ]);
});
test("in whatever order the pages looked", () => {
  expect(layerChanges([...COMES_OVER].reverse(), NONE)).toHaveLength(1);
});
test("at a cut the whole picture is new: no change", () => {
  expect(layerChanges(COMES_OVER, new Set([587]))).toEqual([]);
});
test("frames apart from each other tell nothing", () => {
  expect(layerChanges([COMES_OVER[0], COMES_OVER[2]], NONE)).toEqual([]);
});
test("a pose tells how its arm lies", () => {
  const pose = { arm: "armL", bones: { upper: 0, fore: 0 } } as const;
  expect(layerOfArm(pose)).toBe("as its body");
  expect(layerOfArm({ ...pose, layer: "round" })).toBe(
    "over the table, under the bag",
  );
  expect(layerOfArm({ ...pose, overAhead: 3 })).toBe("past an edge");
});
test("only the very change that was looked at is let stand", () => {
  const [change] = layerChanges(COMES_OVER, NONE),
    list = [
      {
        ...{ at: 19.57, who: "pyranda", limbs: ["armL"], most: 3000 },
        why: "looked at",
      },
    ] as const;
  expect(changeAcceptedAs(change, 2900, list)?.why).toBe("looked at");
  expect(changeAcceptedAs(change, 3100, list)).toBeUndefined();
  expect(
    changeAcceptedAs({ ...change, frame: 588 }, 2900, list),
  ).toBeUndefined();
  expect(
    changeAcceptedAs({ ...change, limb: "armR" }, 2900, list),
  ).toBeUndefined();
});
