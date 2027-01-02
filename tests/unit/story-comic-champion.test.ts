import { describe, expect, it } from "vitest";
import {
  facingsOf,
  uniquePoses,
  type PoseOrder,
} from "../../apps/client/src/story/comic/comic-actors";
import { Pace } from "../../apps/client/src/story/comic/pace";
import { championParts } from "../../apps/client/src/story/comic/cast/champion-parts";

/** Which ways a comic loads a champion's art for (cast/champion-parts.ts). */
const facings = async (order: Partial<PoseOrder>) => {
  const pose: PoseOrder = {
    who: "pyranda",
    skin: null,
    pose: "idle",
    at: 0,
    facing: "left",
    shell: false,
    ...order,
  };
  const parts = await championParts(
    [pose],
    {
      poses: [pose],
      sizes: new Map([["pyranda", 3]]),
      ownLookSize: 2,
      looks: new Map(),
    },
    Pace.hurried(),
  );
  return [...new Set(parts.map((p) => p.asset.key.split("-")[2]))].sort();
};

describe("the art a comic loads of a champion", () => {
  it("is of the way it looks, and of down, which its rig is made facing", async () => {
    expect(await facings({})).toEqual(["down", "left"]);
  });
  it("is of every way it turns while the panel plays", async () => {
    expect(await facings({ turnsFrom: ["up", "right"] })).toEqual([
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
