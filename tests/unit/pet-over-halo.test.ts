import { describe, expect, it } from "vitest";
import { RIG_TIER } from "../../apps/client/src/animation/rig-depth";
import { drawGoldmendFx } from "../../apps/client/src/skins/goldmend-fx";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { depthSort, spot } from "../../apps/client/src/plaza/plaza-depth";
import { PET_OVER_OWNER_REACH } from "../../apps/client/src/plaza/plaza-cosmetics";

// A pet always draws above its fighter's back halo (owner, 15 Dec: "nhớ là
// vòng nằm sau pet nha"). In battle by depth tiers (animation/rig-depth.ts),
// in the Plaza by the depth sort (plaza-depth.ts `above`), in the Lobby by
// the pet's canvas over the fighter's (lobby-pet-layer.spec.ts).

/** A Graphics stand-in that counts its drawing calls. */
function graphics() {
  const count = { n: 0 };
  const g: any = new Proxy(
    {},
    { get: (_, m) => (m === "then" ? undefined : () => (count.n++, g)) },
  );
  return { g, count };
}
const ctx = (over: Partial<FxContext>): FxContext =>
  ({
    emit: () => {},
    chance: () => false,
    x: 200,
    y: 300,
    headX: 200,
    headY: 150,
    headMidY: 180,
    sc: 1,
    now: 10_000,
    dt: 0.05,
    // From behind: the halo is the nearest thing to the camera.
    angle: -Math.PI / 2,
    moving: false,
    dashing: false,
    hurt: false,
    defeated: false,
    greeting: false,
    celebrating: false,
    knockedOut: false,
    ultimate: false,
    ambient: false,
    ...over,
  }) as FxContext;

describe("a pet over its fighter's halo", () => {
  it("in battle: the halo over the body, the pet over the halo, effects over all", () => {
    expect(RIG_TIER.under).toBeLessThan(0);
    expect(RIG_TIER.halo).toBeGreaterThan(0);
    expect(RIG_TIER.pet).toBeGreaterThan(RIG_TIER.halo);
    expect(RIG_TIER.front).toBeGreaterThan(RIG_TIER.pet);
  });

  it("draws the back halo on its own layer, never the front effects", () => {
    const draw = (stage: number) => {
      const g = graphics(),
        under = graphics(),
        halo = graphics();
      drawGoldmendFx(
        ctx({ g: g.g, under: under.g, halo: halo.g }),
        "terradon",
        stage,
      );
      return { g: g.count.n, halo: halo.count.n };
    };
    // Stage II has no back halo: what Stage III adds goes on `halo` alone.
    expect(draw(3).halo).toBeGreaterThan(50);
    expect(draw(3).g).toBe(draw(2).g);
    expect(draw(2).halo).toBe(0);
  });

  it("in the Plaza: a pet near its person draws after them, even behind them", () => {
    const owner = spot(500, 500, 12, 84, () => {}, { sw: 44, name: "owner" });
    // A step behind its person (smaller y), its picture overlapping theirs.
    const near = spot(470, 480, 8, 50, () => {}, {
      sw: 24,
      name: "pet",
      above: { of: owner, reach: PET_OVER_OWNER_REACH },
    });
    expect(depthSort([near, owner]).map((d) => d.name)).toEqual([
      "owner",
      "pet",
    ]);
    // Without the rule it would sort first and the halo would cover it.
    const plain = { ...near, above: undefined };
    expect(depthSort([plain, owner]).map((d) => d.name)).toEqual([
      "pet",
      "owner",
    ]);
    // Far off on an errand it keeps its own place.
    const far = spot(500, 200, 8, 50, () => {}, {
      name: "pet",
      above: { of: owner, reach: PET_OVER_OWNER_REACH },
    });
    expect(depthSort([owner, far]).map((d) => d.name)).toEqual([
      "pet",
      "owner",
    ]);
  });
});
