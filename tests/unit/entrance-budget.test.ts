import { expect, it } from "vitest";
import {
  ENTRANCE_BUDGET,
  playCollectionEntrance,
} from "../../apps/client/src/skins/collection-fx";
import type { FxParticle } from "../../apps/client/src/skins/skin-fx";
import { addParticle } from "../../apps/client/src/animation/rig";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";

/**
 * The fighter's rig keeps 48 particles and drops the oldest for each new one
 * (rig.ts MAX_PARTICLES). An entrance that emitted more lost its own burst,
 * which goes first: Galaxy's and Borealis's Mythical flourish alone is 50,
 * so their own star tunnel and light ribbons never showed.
 */
const rig = (id: string) => {
  const kept: FxParticle[] = [];
  const emitted: FxParticle[] = [];
  playCollectionEntrance(
    (p) => {
      emitted.push(p);
      if (kept.length >= 48) kept.shift();
      kept.push(p);
    },
    id,
    0,
    0,
    1,
  );
  return { kept, emitted };
};

it("keeps every Shop entrance within the rig's particles", () => {
  expect(ENTRANCE_BUDGET).toBe(48);
  const entrances = LOOK_ITEMS.filter((i) => i.slot === "entrance");
  expect(entrances.length).toBeGreaterThanOrEqual(13);
  for (const item of entrances)
    expect(rig(item.id).emitted.length, item.id).toBeLessThanOrEqual(48);
});

it("shows a Mythical entrance's own burst, not just its flourish", () => {
  // Galaxy's star tunnel: rings falling inward and stars rushing in.
  const galaxy = rig("galaxy-entrance").kept;
  expect(galaxy.filter((p) => p.shape === "ring").length).toBe(4);
  expect(galaxy.some((p) => p.shape === "star" && p.color === 0xffffff)).toBe(
    true,
  );
  // Borealis: ribbons of light falling from the sky.
  const borealis = rig("borealis-entrance").kept;
  expect(borealis.some((p) => p.shape === "ray" && p.vy > 300)).toBe(true);
  // The two no longer look alike.
  const shapes = (ps: FxParticle[]) =>
    ps
      .map((p) => p.shape)
      .sort()
      .join();
  expect(shapes(galaxy)).not.toBe(shapes(borealis));
});

it("keeps an entrance's burst while the fighter gives off sparks (Skyfall's column)", () => {
  // The rig's list (rig.ts addParticle): the entrance's particles are held;
  // a skin's sparks and puffs, emitted every frame after it, make room
  // among themselves. Until 4 Dec 2026 the first of those dropped the
  // burst's oldest particle, Skyfall's column of light, 0.1 s in.
  for (const id of [
    "borealis-entrance",
    "galaxy-entrance",
    "portal-entrance",
  ]) {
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
