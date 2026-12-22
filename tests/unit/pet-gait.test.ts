import { describe, expect, it } from "vitest";
import {
  PET_SKINS,
  PET_SKIN_BY_ID,
  PETS,
} from "../../packages/shared/src/pets";
import {
  PET_FLIGHT,
  PET_FOLLOW_SCALE,
  PetGait,
  petFlies,
  petLift,
} from "../../apps/client/src/pets/pet-gait";

const skin = (id: string) => PET_SKIN_BY_ID[id]!;
/** Run a gait `seconds` at 60 fps, its person going or not. */
const run = (g: PetGait, going: boolean, seconds: number, reduced = false) => {
  for (let i = 0; i < Math.round(seconds * 60); i++)
    g.step(going, 1 / 60, reduced);
};

// Owner, 5 Dec: Sproutling flies while its champion moves and lands when
// it stops; Shellkin walks on the ground. Quillpup flew until 6 Dec ("nhím
// sao mà bay đc"): it walks too.
describe("how a pet gets about (pet-gait.ts)", () => {
  it("is decided by species, for every skin", () => {
    expect(PETS.sproutling.flies).toBe(true);
    expect(PETS.quillpup.flies).toBe(false);
    expect(PETS.shellkin.flies).toBe(false);
    for (const s of PET_SKINS) expect(petFlies(s)).toBe(PETS[s.species].flies);
  });

  it("a flier is always up: hovering as its person stands, higher as they go", () => {
    // Owner, 6 Dec: "cho nó bay hẳn luôn" (Sproutling, all the time).
    const g = new PetGait(skin("pet-sproutling-classic"));
    expect(g.air).toBe(1);
    // (Its skin's heights: a "float" skin's are higher.)
    const low = g.low,
      high = g.height,
      bob = PET_FLIGHT.hover * PET_FOLLOW_SCALE;
    expect(high).toBeGreaterThan(low);
    run(g, false, 1);
    for (const t of [0, 0.4, 1.3])
      expect(Math.abs(g.lift(t) - low)).toBeLessThanOrEqual(bob + 1e-9);
    run(g, true, 0.6);
    expect(g.flight).toBeGreaterThan(0.95);
    expect(g.lift(0)).toBeCloseTo(high, 1);
    // Its person stops: back down to its hover, never to the ground.
    run(g, false, 2);
    expect(g.flight).toBeLessThan(0.05);
    expect(g.air).toBe(1);
    expect(g.lift(0)).toBeGreaterThan(low - 0.5);
    // Never a landing squash: it never lands.
    expect(g.squash()).toEqual({ sx: 1, sy: 1 });
  });

  it("with Reduce motion a flier hovers at its fixed height, without a bob", () => {
    const f = new PetGait(skin("pet-sproutling-classic"));
    run(f, true, 1, true);
    expect(f.air).toBe(1);
    for (const t of [0, 0.3, 1.1, 2.7]) expect(f.lift(t)).toBeCloseTo(f.low, 9);
  });

  it("a walker (Shellkin, Quillpup) never leaves the ground", () => {
    for (const s of PET_SKINS.filter((s) => !PETS[s.species].flies)) {
      const g = new PetGait(s);
      run(g, true, 1);
      expect(g.air).toBe(0);
      for (const t of [0, 0.3, 1.1, 2.7]) {
        // Standing: on the ground, whatever its skin's motion ("float" too).
        expect(petLift(s, false, t, true, g)).toBe(0);
        expect(petLift(s, false, t, false, g)).toBe(0);
        // Walking part by part: its feet on the ground.
        expect(petLift(s, true, t, true, g)).toBe(0);
      }
    }
  });

  it("a Legendary or Mythical ('float') flier hovers and flies higher", () => {
    const floaty = PET_SKINS.filter(
      (s) => s.motion === "float" && PETS[s.species].flies,
    );
    expect(floaty.length).toBeGreaterThan(0);
    for (const s of floaty) {
      const g = new PetGait(s);
      expect(g.height).toBe(PET_FLIGHT.floatHeight * PET_FOLLOW_SCALE);
      expect(g.low).toBe(PET_FLIGHT.floatHover * PET_FOLLOW_SCALE);
    }
  });
});
