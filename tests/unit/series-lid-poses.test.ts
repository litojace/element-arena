import { describe, expect, it } from "vitest";
import {
  HUSHES,
  LISTENS,
  onItsWay,
  UP,
} from "../../scripts/series/props/lid-poses";

/** Sharper than this an elbow cannot be drawn whole (props/arm-outline.ts). */
const SHARPEST = 145;
const POSES = { UP, LISTENS, HUSHES };
const WAYS = [
  [UP, LISTENS],
  [LISTENS, HUSHES],
] as const;
const steps = Array.from({ length: 21 }, (_, i) => i / 20);

describe("Voltkit at the lid", () => {
  it.each(Object.entries(POSES))("has both arms, each whole: %s", (_, at) => {
    expect(at.arms.map(({ arm }) => arm)).toEqual(["armL", "armR"]);
    for (const { bones } of at.arms)
      expect(Math.abs(bones.fore - bones.upper)).toBeLessThan(SHARPEST);
  });

  it("keeps the box and what it stands on where they are", () => {
    for (const at of [LISTENS, HUSHES]) {
      expect(at.box).toBe(UP.box);
      expect(at.side).toBe(UP.side);
      expect(at.body.legs).toEqual(UP.body.legs);
    }
  });

  it.each(WAYS)("goes from one pose to the next without a jump", (a, b) => {
    const way = steps.map((k) => onItsWay(a, b, k));
    expect(way[0].neck).toEqual(a.neck);
    expect(way.at(-1)!.neck).toEqual(b.neck);
    way.slice(1).forEach((at, i) =>
      at.arms.forEach(({ bones }, j) => {
        const before = way[i].arms[j].bones;
        expect(Math.abs(bones.upper - before.upper)).toBeLessThan(15);
        expect(Math.abs(bones.fore - before.fore)).toBeLessThan(15);
      }),
    );
  });
});
