// A picture that is turned over (ComicActor.mirrored) still looks and leans
// the way its page says: both are drawn the other way first.
import { describe, expect, it, vi } from "vitest";
import {
  actorFrame,
  toldFaces,
} from "../../apps/client/src/story/comic/comic-timing";
import {
  orderFor,
  type ComicYou,
} from "../../apps/client/src/story/comic/comic-stage";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

vi.mock("phaser", () => ({ default: {} }));

const YOU: ComicYou = { champion: "lumoth", skin: null };
const plain: ComicActor = {
  who: "pyranda",
  pose: "idle",
  facing: "down",
  mood: "gentle",
  gaze: "down-right",
  headLean: 7,
  spot: { x: 30, bottom: 14, height: 39 },
};
const turned: ComicActor = { ...plain, mirrored: true };

describe("a picture turned left for right", () => {
  it("is drawn looking and leaning the other way", () => {
    expect(orderFor(turned, YOU)).toMatchObject({
      gaze: "down-left",
      headLean: -7,
    });
    expect(orderFor(plain, YOU)).toMatchObject({
      gaze: "down-right",
      headLean: 7,
    });
  });
  it("has that face loaded, and wears it while its panel plays", () => {
    expect(toldFaces(turned)).toEqual([{ mood: "gentle", gaze: "down-left" }]);
    expect(actorFrame(turned, 1000, 2, () => false).gaze).toBe("down-left");
  });
  it("leaves up and down as they are", () => {
    for (const gaze of ["up", "down", undefined] as const)
      expect(orderFor({ ...turned, gaze }, YOU).gaze).toBe(gaze);
  });
});
