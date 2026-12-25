import { describe, expect, it } from "vitest";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import { isNearEar } from "../../apps/client/src/champion-redesign/near-ear";
import { moonlit } from "../../apps/client/src/skins/tailored/costumes/astrabun/moon";

/**
 * The moon behind Astrabun's head is on the ears' far layer, and the rig swings
 * long ears in a dash. It holds them where their own layer carries the mark.
 */
describe("Astrabun's moon goes with its head", () => {
  it.each(["down", "left"] as const)("holds the ears still, %s", (dir) => {
    const worn = moonlit({ dir, arms: "rest", small: false });
    expect(worn.earFar?.under).toBeDefined();
    expect(isNearEar(worn.ears?.over?.(definitions("moon")) ?? "")).toBe(true);
  });

  it("is on the headwear's rigid layer from behind", () => {
    const worn = moonlit({ dir: "up", arms: "rest", small: false });
    expect(worn.flame?.over).toBeDefined();
    expect(worn.earFar).toBeUndefined();
  });
});
