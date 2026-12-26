import { describe, expect, it, vi } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { posedRig } from "../helpers/rig-scene";

vi.mock("phaser", () => ({ default: {} }));

/** The head's rotation, frame by frame, standing idle facing the camera. */
function idleHead(id: CharacterId) {
  const { rig, part } = posedRig(id, rigAssets(id));
  const head = part("head");
  const pose: AnimationPose = {
    hp: 100,
    speed: 0,
    angle: Math.PI / 2,
    dash: false,
    jump: false,
  };
  const render = (now: number) => rig.render(pose, 200, 174, now, 1, false);
  // Mystowl's owlish tilt comes now and then, to a random side: held off
  // here, so what is left is the head's resting angle and the breath. (After
  // a first frame: a rig that comes on screen plans its tilt anew.)
  render(50_000);
  (rig as any).tiltAt = Infinity;
  const angles: number[] = [];
  // Two idle breaths (the bob runs on sin(now / 430), about 2.7 s each).
  for (let frame = 1; frame <= 340; frame++) {
    render(50_000 + frame * 16);
    angles.push(head.rotation);
  }
  return angles;
}

describe("fighters' heads sit straight", () => {
  it.each(Object.keys(CHARACTERS) as CharacterId[])(
    "%s's head is level on average while it stands idle",
    (id) => {
      // Over two whole breaths the rocking cancels out: what is left is a
      // lean to one side.
      const angles = idleHead(id);
      const mean = angles.reduce((a, b) => a + b, 0) / angles.length;
      expect(Math.abs(mean), `${id} leans`).toBeLessThan(0.01);
    },
  );
});
