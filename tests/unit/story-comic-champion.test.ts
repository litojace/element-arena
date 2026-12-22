import { describe, expect, it } from "vitest";
import {
  facingsOf,
  uniquePoses,
  type PoseOrder,
} from "../../apps/client/src/story/comic/comic-actors";
import { poseAssets } from "../../apps/client/src/story/comic/cast/champion";

/** Which ways a comic loads a champion's art for (cast/champion.ts). */
const facings = (order: Partial<PoseOrder>) => {
  const assets = poseAssets("pyranda", {
    who: "pyranda",
    skin: null,
    pose: "idle",
    at: 0,
    facing: "left",
    shell: false,
    ...order,
  });
  return [...new Set(assets.map(({ key }) => key.split("-")[2]))].sort();
};

describe("the art a comic loads of a champion", () => {
  it("is of the way it looks, and of down, which its rig is made facing", () => {
    expect(facings({})).toEqual(["down", "left"]);
  });
  it("is of every way it turns while the panel plays", () => {
    expect(facings({ turnsFrom: ["up", "right"] })).toEqual([
      "down",
      "left",
      "right",
      "up",
    ]);
  });
});

describe("the poses a comic paints", () => {
  const facingUs = {
    who: "pyranda",
    skin: null,
    pose: "idle",
    at: 0.3,
    facing: "left",
    shell: false,
  } as const;

  it("keeps every way a pose looked before, whichever panel shows it last", () => {
    const turned = { ...facingUs, turnsFrom: ["up"] } as const;
    const other = { ...facingUs, turnsFrom: ["down"] } as const;
    for (const orders of [
      [turned, facingUs, other],
      [other, facingUs, turned],
    ]) {
      const poses = uniquePoses(orders);
      expect(poses).toHaveLength(1);
      expect(facingsOf(poses[0]).toSorted()).toEqual(["down", "left", "up"]);
    }
  });
});
