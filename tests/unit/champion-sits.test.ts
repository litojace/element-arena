import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "@arena/shared";
import { AnimationController } from "../../apps/client/src/animation/controller";
import { SITS, seatOf } from "../../apps/client/src/animation/champion-sits";

/**
 * Sitting (champion-sits.ts), which the story comics use: every champion
 * can, "you" being any of them. How it looks, whole and on the ground, is
 * tests/visual/champion-sits.spec.ts.
 */
const standing = { hp: 100, speed: 0, angle: 0, dash: false, jump: false };

describe("champions sitting", () => {
  it("every champion has a sit, from every side", () => {
    for (const id of FIGHTER_IDS) {
      expect(SITS[id], id).toBeTypeOf("function");
      for (const facing of ["down", "left", "right", "up"] as const)
        expect(
          Number.isFinite(seatOf(id, facing).drop),
          `${id} ${facing}`,
        ).toBe(true);
    }
  });
  it("is held while the pose asks for it, and ends when it stops", () => {
    const c = new AnimationController();
    expect(c.update({ ...standing, sit: true }, 1000, 60)).toBe("sit");
    expect(c.update({ ...standing, sit: true }, 9000, 60)).toBe("sit");
    expect(c.started).toBe(1000);
    expect(c.update(standing, 9016, 60)).toBe("idle");
  });
  it("gives way to walking and to being hit", () => {
    const c = new AnimationController();
    c.update({ ...standing, sit: true }, 1000, 60);
    expect(c.update({ ...standing, sit: true, speed: 40 }, 1016, 60)).toBe(
      "walk",
    );
    c.update({ ...standing, sit: true }, 1032, 60);
    c.trigger("hurt", 1048, 300);
    expect(c.update({ ...standing, sit: true }, 1064, 60)).toBe("hurt");
  });
});
