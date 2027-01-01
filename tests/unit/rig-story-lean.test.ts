import { describe, expect, it, vi } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { posedRig } from "../helpers/rig-scene";

vi.mock("phaser", () => ({ default: {} }));

/**
 * What a story comic turns on a champion (AnimationPose.headLean, crest) is
 * turned by that much, on a phone at any frame rate. The head's lean was added
 * again each frame: 8 degrees showed as 21 at 60 frames a second and as 38 at
 * 120 (1 Jan 2027).
 */
const LEAN = 0.2;
/** A figure that acts nothing. */
const RESTING = {
  lean: 0,
  shoulders: 0,
  sink: 0,
  nod: 0,
  tuck: 0,
  ears: 0,
  tail: 0,
};
const standing = { hp: 100, speed: 0, angle: 0, dash: false, jump: false };
/** How far `name` is turned by the pose's `asked`, a second on at `fps`. */
function turned(name: string, asked: object, fps: number, reduced: boolean) {
  const after = (more: object) => {
    const { rig, part } = posedRig("pangrove", rigAssets("pangrove"));
    for (let f = 0; f <= fps; f++) {
      const now = 50_000 + (f * 1000) / fps;
      rig.render({ ...standing, ...more }, 200, 174, now, 1, reduced);
    }
    return part(name).rotation;
  };
  return after(asked) - after({});
}

describe("a story's own turn of a champion's part", () => {
  it.each([30, 60, 120])("leans the head as asked at %i fps", (fps) => {
    for (const reduced of [false, true])
      for (const name of ["head", "eyes", "ears"])
        expect(
          turned(name, { headLean: LEAN }, fps, reduced),
          `${name}, reduced: ${reduced}`,
        ).toBeCloseTo(LEAN, 2);
  });
  // Side on, ears also turn on the head (acting.ts). They ease with Reduce
  // motion; in full motion they hang on springs, which never add up.
  it.each([30, 60, 120])("droops acted ears alike at %i fps", (fps) => {
    const acting = { ...RESTING, nod: LEAN, ears: 1 };
    for (const reduced of [false, true]) {
      const head = turned("head", { acting }, fps, reduced);
      expect(head, `head, reduced: ${reduced}`).toBeCloseTo(LEAN, 2);
      expect(
        turned("ears", { acting }, fps, reduced) - head,
        `ears on it, reduced: ${reduced}`,
      ).toBeCloseTo(-0.16, 2);
    }
  });
  it.each([30, 60, 120])("bends the crest alike at %i fps", (fps) => {
    expect(turned("flame", { crest: LEAN }, fps, true)).toBeCloseTo(LEAN, 3);
  });
});
