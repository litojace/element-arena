import type { Projectile } from "@arena/shared";
import { describe, expect, it, vi } from "vitest";
import { fxFor } from "../../apps/client/src/fx-engine";
import { duskveilFx } from "../../apps/client/src/skill-fx/duskveil";
import { mosslothFx } from "../../apps/client/src/skill-fx/mossloth";
import { pangroveFx } from "../../apps/client/src/skill-fx/pangrove";
import { shadopusFx } from "../../apps/client/src/skill-fx/shadopus";
import { wombolderFx } from "../../apps/client/src/skill-fx/wombolder";
import { AT, colorOf, move, shotAt, skillStage } from "./skill-stage";

const UP = -Math.PI / 2,
  DOWN = Math.PI / 2;

/** A shot leaves whoever throws it: over their head only toward the camera. */
describe.each([
  [wombolderFx, "wombolder", "bush-boomerang"],
  [duskveilFx, "duskveil", "lantern-wisp"],
  [duskveilFx, "duskveil", "ghostfire"],
  [shadopusFx, "shadopus", "ink-jet"],
  [pangroveFx, "pangrove", "scale-shrapnel"],
  [mosslothFx, "mossloth", "seed-spit"],
] as const)("%#: %s's shot", (kit, id, ability) => {
  /** Whether it is drawn over every fighter, `flown` px on its way. */
  const over = (way: number, flown: number, back = false) => {
    const { scene, graphics } = skillStage({}).stage(),
      solid = vi.spyOn(fxFor(scene), "solid", "get"),
      a = move(id, ability);
    kit[ability].projectile!(
      graphics(),
      {
        id: 3,
        owner: "me",
        x: AT.x + Math.cos(way) * flown,
        y: AT.y + Math.sin(way) * flown,
        vx: Math.cos(way) * a.speed,
        vy: Math.sin(way) * a.speed,
        remaining: a.range - flown,
        ability: a,
        color: colorOf(id),
        back,
      } as unknown as Projectile,
      500,
    );
    return solid.mock.calls.length > 0;
  };

  it("goes up from behind their head, then over the rest", () => {
    for (const flown of [0, 12, 30, 60, 90])
      expect(over(UP, flown), `${flown} px`).toBe(false);
    expect(over(UP, 200)).toBe(true);
  });

  it("leaves in front of them toward the camera", () => {
    expect(over(DOWN, 20)).toBe(true);
  });

  if (ability === "bush-boomerang")
    it("comes back in front of them, thrown whichever way", () => {
      expect(over(UP, 20, true)).toBe(true);
    });

  // Loose bits are drawn over every fighter, wherever they were let go.
  it("lets nothing go on the back of their head", () => {
    const { scene } = skillStage({}).stage(),
      burst = vi.spyOn(fxFor(scene), "burst");
    kit[ability].cast?.(
      scene,
      move(id, ability),
      AT.x,
      AT.y,
      UP,
      colorOf(id),
      shotAt(0, 0.1, 0.25, 0.5, 0.8),
    );
    const onHead = burst.mock.calls.filter(
      // Itself, and its shadow on the floor under it.
      ([b]) =>
        [b.y - (b.z ?? 0), b.y].some(
          (y) => Math.hypot(b.x - AT.x, y - (AT.y - 12)) < 16,
        ),
    );
    expect(onHead).toEqual([]);
  });
});
