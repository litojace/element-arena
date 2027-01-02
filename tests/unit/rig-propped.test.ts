import { expect, it, vi } from "vitest";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));

/** How far a move raises Voltkit, `seconds` after it starts. */
function raisedAt(
  move: "wave" | "victory",
  look: AnimationPose["look"],
  seconds: number,
) {
  const { rig, frame } = fakeRig("voltkit");
  frame(0, { look });
  rig.controller.trigger(move, 0, 3000);
  for (let ms = 50; ms <= seconds * 1000; ms += 50) frame(ms, { look });
  return rig.propped ?? 0;
}

// A match's name and health bar go up by this (battle/arena-scene.ts): they
// hung over the face of a fighter up on a podium.
it("tells how far a podium or a rock pile raises its fighter", () => {
  expect(
    raisedAt("wave", { entrance: "winners-podium-entrance" }, 1.5),
  ).toBeGreaterThan(10);
  expect(
    raisedAt("victory", { victory: "rockslide-flex" }, 1.5),
  ).toBeGreaterThan(10);
});

it("is nothing for a fighter on the ground", () => {
  expect(raisedAt("wave", {}, 1.5)).toBe(0);
  expect(raisedAt("victory", {}, 1.5)).toBe(0);
});
