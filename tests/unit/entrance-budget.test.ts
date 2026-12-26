import { expect, it } from "vitest";
import { playCollectionEntrance } from "../../apps/client/src/skins/collection-fx";
import type { FxParticle } from "../../apps/client/src/skins/skin-fx";
import { addParticle } from "../../apps/client/src/animation/rig";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";

const burst = (id: string) => {
  const emitted: FxParticle[] = [];
  playCollectionEntrance((p) => emitted.push(p), id, 0, 0, 1);
  return emitted;
};

it("shares no burst between entrances: only Rainbow throws stars", () => {
  // Owner, 22 Dec 2026: too many effects looked the same. Every Epic and up
  // had one ring, beam and star burst laid over its own scene.
  const entrances = [
    ...LOOK_ITEMS.filter((i) => i.slot === "entrance").map((i) => i.id),
    ...Object.entries(RAID_COSMETICS)
      .filter(([, v]) => v.slot === "entrance")
      .map(([id]) => id),
    ...REWARD_ITEMS.filter((i) => i.slot === "entrance").map((i) => i.id),
  ];
  expect(entrances.length).toBeGreaterThanOrEqual(25);
  expect(entrances.filter((id) => burst(id).length)).toEqual([
    "rainbow-entrance",
  ]);
  // The rig keeps 48 (rig.ts MAX_PARTICLES) and drops the oldest.
  expect(burst("rainbow-entrance").length).toBeLessThanOrEqual(48);
});

it("keeps an entrance's burst while the fighter gives off sparks (Rainbow's stars)", () => {
  // The rig's list (rig.ts addParticle): the entrance's particles are held;
  // a skin's sparks and puffs, emitted every frame after it, make room
  // among themselves. Until 4 Dec 2026 the first of those dropped the
  // burst's oldest particle, Skyfall's column of light, 0.1 s in.
  {
    const id = "rainbow-entrance";
    type P = FxParticle & { held?: boolean };
    const list: P[] = [];
    playCollectionEntrance(
      (p) => addParticle(list, { ...p, held: true } as P, 48),
      id,
      0,
      0,
      1,
    );
    const burst = [...list];
    expect(burst.length, id).toBeGreaterThan(0);
    expect(burst.length, id).toBeLessThanOrEqual(48);
    for (let i = 0; i < 60; i++)
      addParticle(
        list,
        {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          life: 0.5,
          size: 2,
          color: 0xffffff,
          shape: "spark",
        },
        48,
      );
    expect(list.length, id).toBeLessThanOrEqual(48);
    for (const p of burst) expect(list, `${id}: ${p.shape}`).toContain(p);
  }
  // Sparks still take whatever room the burst leaves.
  const list: (FxParticle & { held?: boolean })[] = [];
  for (let i = 0; i < 60; i++)
    addParticle(
      list,
      { x: i, y: 0, vx: 0, vy: 0, life: 1, size: 2, color: 0, shape: "dot" },
      48,
    );
  expect(list.map((p) => p.x)).toEqual(
    Array.from({ length: 48 }, (_, i) => i + 12),
  );
});
