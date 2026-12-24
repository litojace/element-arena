import { describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { fakeChildren } from "./fake-children";
import { fakeObject } from "./fake-object";

/**
 * The light in a caster's hand shows only while the hand does. It floated
 * beside Terradon's shell and over Pangrove's mound of earth (23 Dec).
 */

vi.mock("phaser", () => ({ default: {} }));

/** How lit the hand is, 0 to 1, after half a second in a pose. */
function handLit(id: CharacterId, pose: Partial<AnimationPose>) {
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => fakeObject({ ...fakeChildren() }),
      graphics: () => fakeObject(),
      image: () => fakeObject(),
    },
  };
  const rig = new FighterRig(scene as any, id, rigAssets(id, undefined));
  const rest = { hp: 100, speed: 0, angle: 0, dash: false, jump: false };
  for (let now = 0; now <= 500; now += 16)
    rig.render({ ...rest, ...pose }, 200, 174, now, 1, false);
  return rig["castLit"];
}

describe("the light in a caster's hand", () => {
  it.each([
    ["terradon", { shell: true }],
    ["pangrove", { mound: { churn: 0, heading: 0 } }],
  ] as const)("goes while %s's hand is out of sight", (id, hidden) => {
    expect(handLit(id, { charging: true })).toBe(1);
    expect(handLit(id, { charging: true, ...hidden })).toBe(0);
  });
});
