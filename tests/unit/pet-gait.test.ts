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

  it("a flier takes off as its person goes and lands when they stop", () => {
    const g = new PetGait(skin("pet-sproutling-classic"));
    expect(g.air).toBe(0);
    run(g, true, 0.6);
    expect(g.air).toBeGreaterThan(0.95);
    expect(g.lift(0)).toBeGreaterThan(PET_FLIGHT.height * PET_FOLLOW_SCALE - 1);
    // A pause shorter than landAfter: still aloft.
    run(g, false, PET_FLIGHT.landAfter * 0.5);
    expect(g.airborne).toBe(true);
    // Stood still: down, feet on the ground, and a squash as it touches.
    let squashed = false;
    for (let i = 0; i < 90; i++) {
      g.step(false, 1 / 60);
      if (g.squash().sy < 0.95) squashed = true;
    }
    expect(g.air).toBe(0);
    expect(g.lift(1.234)).toBe(0);
    expect(squashed).toBe(true);
  });

  it("a walker, and anyone with Reduce motion, never leaves the ground", () => {
    for (const id of [
      "pet-shellkin-classic",
      ...PET_SKINS.filter((s) => s.species === "shellkin").map((s) => s.id),
    ]) {
      const g = new PetGait(skin(id));
      run(g, true, 1);
      expect(g.air).toBe(0);
      for (const t of [0, 0.3, 1.1, 2.7]) {
        // Standing: on the ground, whatever its skin's motion ("float" too).
        expect(petLift(skin(id), false, t, true, g)).toBe(0);
        expect(petLift(skin(id), false, t, false, g)).toBe(0);
        // Walking part by part: its feet on the ground.
        expect(petLift(skin(id), true, t, true, g)).toBe(0);
      }
    }
    const f = new PetGait(skin("pet-sproutling-classic"));
    run(f, true, 1, true);
    expect(f.air).toBe(0);
  });

  it("a Legendary or Mythical ('float') flier flies higher, and stands when it lands", () => {
    const floaty = PET_SKINS.filter(
      (s) => s.motion === "float" && PETS[s.species].flies,
    );
    expect(floaty.length).toBeGreaterThan(0);
    for (const s of floaty) {
      const g = new PetGait(s);
      expect(g.height).toBe(PET_FLIGHT.floatHeight * PET_FOLLOW_SCALE);
      run(g, false, 1);
      for (const t of [0, 0.5, 1.7])
        expect(petLift(s, false, t, true, g)).toBe(0);
    }
  });
});
