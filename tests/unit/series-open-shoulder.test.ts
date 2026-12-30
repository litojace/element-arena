import { describe, expect, it } from "vitest";
import type { Point } from "../../scripts/series/engine/arms";
import { boneEnd } from "../../scripts/series/engine/reach";
import {
  BONES,
  SHOULDERS,
  type Bones,
} from "../../scripts/series/engine/skeleton";
import { openShoulder } from "../../scripts/series/props/open-shoulder";
import { sideUpTo } from "../../scripts/series/props/torso-edge";

const { upper, fore, half } = BONES.voltkit,
  { front } = SHOULDERS;
/** Its paws on the lid of the box at the door, and flung up for joy. */
const ON_LID: Bones = { upper: 24, fore: -10 },
  ALMOST_STRAIGHT: Bones = { upper: 26, fore: 22 },
  SPREAD: Bones = { upper: 62, fore: 128 };

function shoulderOf(bones: Bones, out: 1 | -1, lid = Infinity) {
  const on = { lean: 0, out },
    shoulder = { x: 0, y: 0 },
    elbow = boneEnd(shoulder, bones.upper, upper, on),
    paw = boneEnd(elbow, bones.fore, fore, on),
    torso = sideUpTo("chin").map(({ x, y }) => ({
      x: (x - front.x) * out,
      y: y - front.y,
    }));
  return openShoulder(
    { shoulder, elbow, paw, half },
    torso,
    out,
    ({ y }) => y < lid,
  );
}
/** The sharpest turn from one step of a line to the next, in radians. */
function sharpest(line: readonly Point[]) {
  const ways = line
    .slice(1)
    .map((b, i) => ({ x: b.x - line[i].x, y: b.y - line[i].y }))
    .filter(({ x, y }) => Math.hypot(x, y) > 1e-3);
  return Math.max(
    ...ways
      .slice(1)
      .map((b, i) =>
        Math.abs(
          Math.atan2(
            ways[i].x * b.y - ways[i].y * b.x,
            ways[i].x * b.x + ways[i].y * b.y,
          ),
        ),
      ),
  );
}

describe("a shoulder an arm grows out of, from the front", () => {
  const poses = [
    ["on a lid", ON_LID],
    ["almost straight", ALMOST_STRAIGHT],
    ["spread", SPREAD],
  ] as const;
  it.each(poses)("%s: one line from the neck to the paw", (_, bones) => {
    for (const out of [1, -1] as const)
      expect(sharpest(shoulderOf(bones, out).over)).toBeLessThan(0.35);
  });
  it.each(poses)("%s: the same on both sides", (_, bones) => {
    const right = shoulderOf(bones, 1),
      left = shoulderOf(bones, -1);
    for (const part of ["over", "under"] as const) {
      expect(left[part]).toHaveLength(right[part].length);
      left[part].forEach((at, i) => {
        expect(-at.x).toBeCloseTo(right[part][i].x, 6);
        expect(at.y).toBeCloseTo(right[part][i].y, 6);
      });
    }
  });
  it("leaves the body at one spot, however the arm is held", () => {
    const [lid, straight, spread] = poses.map(
      ([, bones]) => shoulderOf(bones, 1).shape[0],
    );
    expect(straight).toEqual(lid);
    expect(spread).toEqual(lid);
  });
  it("shows no second line of the body outside an arm on a lid", () => {
    // (The lid hides all that is further down than that.)
    const seen = shoulderOf(ON_LID, 1)
      .flank.flat()
      .filter(({ y }) => y < 14);
    expect(seen).toEqual([]);
  });
  it("opens into the chest: the lower line begins at the armpit, from nothing", () => {
    const { under, thins } = shoulderOf(ON_LID, 1);
    expect(under[0].y).toBeGreaterThan(5);
    expect(thins).toBeGreaterThan(5);
  });
  it("comes out of the body's own line where the arm is raised", () => {
    const { under, thins, flank } = shoulderOf(SPREAD, 1);
    expect(thins).toBeLessThan(1);
    const [last] = flank;
    const end = last[0];
    expect(Math.hypot(end.x - under[0].x, end.y - under[0].y)).toBeLessThan(2);
  });
  it("begins from nothing where a lid hides the body's own line", () => {
    const { under, thins } = shoulderOf(SPREAD, 1, 18);
    expect(under[0].y).toBeLessThan(18);
    expect(thins).toBeGreaterThan(5);
  });
});

describe("the line between an arm and its torso, from the front", () => {
  it("ends well below the chin: no scarf may have to hide it", () => {
    const armpit = sideUpTo("armpit").at(-1)!,
      chin = sideUpTo("chin").at(-1)!;
    expect(armpit.y - chin.y).toBeGreaterThan(5);
  });
});
