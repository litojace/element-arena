import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("phaser", () => ({ default: {} }));

import type { CharacterId } from "@arena/shared";
import type { SkinLook } from "../../apps/client/src/creature-design";
import type { AnimationState } from "../../apps/client/src/animation/controller";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { fakeRig } from "./fake-rig";

const IDS = ["tidefin", "astrabun"] as const;
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

/** How far a layer turns away from the part it is worn on during a move. */
function widestSwing(
  id: CharacterId,
  [layer, on]: readonly [RegExp, RegExp],
  move: AnimationState,
  skin?: SkinLook,
) {
  if (skin) rigAssets(id, skin);
  const { part, frame, start } = fakeRig(id);
  const pose = { angle: -Math.PI / 2, skin };
  // Two frames at rest set its springs, which the move then shakes.
  frame(16, pose);
  frame(32, pose);
  start(move, 48);
  let widest = 0;
  for (let now = 48; now < 2200; now += 16) {
    frame(now, pose);
    const swing = part(layer).rotation - part(on).rotation;
    widest = Math.max(widest, Math.abs(swing));
  }
  return widest;
}
const BACK = [/-scarf/, /-body/] as const,
  HEAD = [/-flame/, /-head/] as const;
const WAYFARER = { skin: "tidefin-wayfarer", stage: 1 },
  TOP_HAT = { skin: "astrabun-stars-stripes", stage: 1 };

describe("a costume worn on a redesigned champion", () => {
  it("stays on its back through the greeting", () => {
    useRedesign("tidefin", POLISHED.tidefin!);
    expect(widestSwing("tidefin", BACK, "wave", WAYFARER)).toBeLessThan(0.08);
  });

  it("leaves the champion's own sash as lively as it was", () => {
    useRedesign("tidefin", POLISHED.tidefin!);
    expect(widestSwing("tidefin", BACK, "wave")).toBeGreaterThan(0.2);
  });

  it("sits firmly on its head when it is hit", () => {
    useRedesign("astrabun", POLISHED.astrabun!);
    expect(widestSwing("astrabun", HEAD, "hurt", TOP_HAT)).toBeCloseTo(0, 5);
  });

  it("changes nothing in today's drawings", () => {
    expect(widestSwing("tidefin", BACK, "wave", WAYFARER)).toBeGreaterThan(0.2);
    expect(widestSwing("astrabun", HEAD, "hurt", TOP_HAT)).toBeGreaterThan(
      0.05,
    );
  });
});
