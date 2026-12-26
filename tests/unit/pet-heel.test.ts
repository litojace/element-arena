import { describe, expect, it } from "vitest";
import { HEEL_BEHIND, heelSpot } from "../../apps/client/src/pets/pet-heel";
import { RIG_TIER, petDepth } from "../../apps/client/src/animation/rig-depth";

// Issue #1431: a champion beside a court block's end put its pet's heel
// inside the block (Bamboo Dojo's folding screen 540,220 200×60; champion
// at 766,240, feet at 254.7, facing right), drawn over it with its shadow
// under it.
const SCREEN = { x: 540, y: 220, w: 200, h: 60 };
const inside = (x: number, y: number) =>
  x > SCREEN.x &&
  x < SCREEN.x + SCREEN.w &&
  y > SCREEN.y &&
  y < SCREEN.y + SCREEN.h;
const free = (x: number, y: number) => !inside(x, y);
const fighterDepth = (y: number) => 2 + y / 10000;

describe("a battle pet's heel (pet-heel.ts)", () => {
  it("stays on its side when that is open ground", () => {
    const h = heelSpot({ x: 900, feetY: 500, side: -1, free });
    expect(h).toEqual({ x: 900 - HEEL_BEHIND, y: 504, side: -1 });
  });

  it("never stands inside a block: it takes the other side (#1431)", () => {
    const h = heelSpot({ x: 766, feetY: 254.7, side: -1, free });
    expect(inside(h.x, h.y)).toBe(false);
    expect(h.side).toBe(1);
    expect(h.x).toBe(766 + HEEL_BEHIND);
  });

  it("keeps where it stands when both sides are walled", () => {
    const walls = (x: number) => x < 760 || x > 772;
    const h = heelSpot({
      x: 766,
      feetY: 254.7,
      side: -1,
      free: (x) => !walls(x),
      at: { x: 770, y: 258.7 },
    });
    expect(h).toMatchObject({ x: 770, y: 258.7 });
  });

  it("falls back to its champion's ground with nowhere open", () => {
    const h = heelSpot({
      x: 766,
      feetY: 254.7,
      side: 1,
      free: (x) => x === 766,
      at: { x: NaN, y: NaN },
    });
    expect(h).toMatchObject({ x: 766, y: 254.7 + 4 });
  });
});

describe("a battle pet's depth (rig-depth.ts petDepth)", () => {
  it("sorts behind a block whose front edge is nearer than its feet", () => {
    // Its champion beside the screen's end (y 240), the pet 21 px behind
    // the screen's front edge: the screen (sorted at its front edge) draws
    // over it. Sorted by its champion's feet plus its tier it drew over.
    const pet = petDepth(258.7, 240, fighterDepth);
    expect(pet).toBeLessThan(fighterDepth(SCREEN.y + SCREEN.h));
  });

  it("sorts by its own ground when that is nearer than its champion", () => {
    const pet = petDepth(400, 300, fighterDepth);
    expect(pet).toBeGreaterThan(fighterDepth(400));
    expect(pet).toBeLessThan(fighterDepth(401));
  });

  it("never sorts under its own champion's halo and rings (owner, 15 Dec)", () => {
    // Wandering behind its champion.
    const pet = petDepth(240, 300, fighterDepth);
    expect(pet).toBeGreaterThanOrEqual(fighterDepth(300) + RIG_TIER.pet);
    expect(pet).toBeGreaterThan(fighterDepth(300) + RIG_TIER.halo);
  });
});
