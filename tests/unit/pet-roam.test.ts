import { describe, expect, it } from "vitest";
import {
  PetRoam,
  clearOfOwner,
  stroll,
  type PetRoamStep,
} from "../../apps/client/src/pets/pet-roam";
import { PET_ROAM } from "../../apps/client/src/plaza/plaza-pets";

/*
 * A pet with a mind of its own (owner, 4 Dec): once its person has stood
 * still a moment it wanders about them and does tricks; the moment they
 * move it comes back to heel.
 */
const DT = 1 / 60;

/** Run `seconds` with its person standing at (0, 0); the pet walks as told. */
function run(roam: PetRoam, seconds: number, start = { x: -20, y: 6 }) {
  const pet = { ...start };
  const steps: (PetRoamStep | null)[] = [];
  for (let i = 0; i < seconds / DT; i++) {
    const r = roam.step(0, 0, pet.x, pet.y, DT);
    steps.push(r);
    if (r?.walking)
      Object.assign(pet, stroll(pet.x, pet.y, r.x, r.y, roam.o.speed, DT));
  }
  return { steps, pet };
}

describe("pet roam", () => {
  it("waits at heel until its person has stood still for a moment", () => {
    const roam = new PetRoam(PET_ROAM, 3);
    const { steps } = run(roam, PET_ROAM.after - 0.2);
    expect(steps.every((s) => s === null)).toBe(true);
    const later = run(roam, 0.5).steps;
    expect(later.some((s) => s !== null)).toBe(true);
  });

  it("comes back to heel the moment its person moves", () => {
    const roam = new PetRoam(PET_ROAM, 5);
    run(roam, PET_ROAM.after + 2);
    expect(roam.active).toBe(true);
    expect(roam.step(3, 0, 0, 0, DT)).toBeNull();
    expect(roam.active).toBe(false);
    // And waits the whole moment again before wandering off.
    expect(roam.step(3, 0, 0, 0, PET_ROAM.after - 0.1)).toBeNull();
  });

  it("a person nudged by less than a pixel still counts as standing", () => {
    const roam = new PetRoam(PET_ROAM, 2);
    let r: PetRoamStep | null = null;
    for (let i = 0; i < (PET_ROAM.after + 0.5) / DT; i++)
      r = roam.step(Math.sin(i) * 0.2, 0, -20, 6, DT);
    expect(r).not.toBeNull();
  });

  it("wanders to spots within its ring round its person, and they vary", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const roam = new PetRoam(PET_ROAM, seed);
      const spots = new Set<string>();
      for (const s of run(roam, 40).steps) {
        if (!s) continue;
        // Back to a circle: the ground's depth squeezes up and down.
        const r = Math.hypot(s.x, s.y / PET_ROAM.depth);
        expect(r).toBeGreaterThanOrEqual(PET_ROAM.near - 1e-6);
        expect(r).toBeLessThanOrEqual(PET_ROAM.far + 1e-6);
        spots.add(`${s.x.toFixed(1)},${s.y.toFixed(1)}`);
      }
      expect(spots.size).toBeGreaterThanOrEqual(5);
    }
  });

  it("goes round its person, not only to one side", () => {
    const roam = new PetRoam(PET_ROAM, 11);
    const sides = new Set<number>();
    for (const s of run(roam, 60).steps) if (s) sides.add(Math.sign(s.x));
    expect(sides.has(1) && sides.has(-1)).toBe(true);
  });

  it("does tricks on its own, one at a time, never a hug", () => {
    const roam = new PetRoam(PET_ROAM, 9);
    const tricks = run(roam, 60)
      .steps.map((s) => s?.trick)
      .filter(Boolean);
    expect(tricks.length).toBeGreaterThanOrEqual(3);
    expect(tricks).not.toContain("love");
    expect(new Set(tricks).size).toBeGreaterThanOrEqual(2);
  });

  it("stands at its spot looking at its person, walking only on the way", () => {
    const roam = new PetRoam(PET_ROAM, 4);
    const steps = run(roam, 30).steps.filter(Boolean) as PetRoamStep[];
    expect(steps.some((s) => s.walking)).toBe(true);
    expect(steps.some((s) => !s.walking && s.faceOwner)).toBe(true);
    for (const s of steps) expect(s.faceOwner).toBe(!s.walking);
  });

  it("stuck against something solid, it gives up and stops there", () => {
    const roam = new PetRoam(PET_ROAM, 6);
    let r: PetRoamStep | null = null;
    // The pet never moves (a wall): it still arrives after a few seconds.
    for (let i = 0; i < (PET_ROAM.after + 5) / DT; i++)
      r = roam.step(0, 0, -20, 6, DT) ?? r;
    const arrivedOnce = r && !r.walking;
    // Either standing now, or it has since picked another spot.
    expect(arrivedOnce || r?.walking).toBe(true);
    let stood = false;
    for (let i = 0; i < 10 / DT; i++)
      if (!roam.step(0, 0, -20, 6, DT)?.walking) stood = true;
    expect(stood).toBe(true);
  });

  it("waits out a trick under way before it sets off again", () => {
    const roam = new PetRoam(PET_ROAM, 7);
    const { pet } = run(roam, PET_ROAM.after + 8);
    // Busy for a long while: never walks off or starts another trick.
    let first: PetRoamStep | null = null;
    for (let i = 0; i < 10 / DT; i++) {
      const r = roam.step(0, 0, pet.x, pet.y, DT, true);
      first ??= r;
      if (first && !first.walking) {
        expect(r?.walking).toBe(false);
        expect(r?.trick).toBeNull();
      }
    }
  });

  it("never stops on its person's body: beside them or clearly in front", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      for (const s of run(new PetRoam(PET_ROAM, seed), 40).steps) {
        if (!s) continue;
        expect(clearOfOwner(PET_ROAM, s.x, s.y)).toBe(true);
        // Never straight behind them, where they would hide it.
        if (s.y < 0)
          expect(Math.abs(s.x)).toBeGreaterThanOrEqual(PET_ROAM.near * 0.9);
      }
    }
  });

  it("keeps to open ground: never a spot inside a wall", () => {
    // A wall filling everything right of its person.
    const free = (x: number) => x < 10;
    const roam = new PetRoam(PET_ROAM, 12);
    const pet = { x: -20, y: 6 };
    for (let i = 0; i < 40 / DT; i++) {
      const r = roam.step(0, 0, pet.x, pet.y, DT, false, free);
      if (!r) continue;
      expect(r.x).toBeLessThan(10);
      if (r.walking)
        Object.assign(pet, stroll(pet.x, pet.y, r.x, r.y, PET_ROAM.speed, DT));
    }
  });

  it("boxed in, it stays where it is", () => {
    const roam = new PetRoam(PET_ROAM, 13);
    let r: PetRoamStep | null = null;
    for (let i = 0; i < (PET_ROAM.after + 1) / DT; i++)
      r = roam.step(0, 0, -20, 6, DT, false, () => false) ?? r;
    expect(r).toMatchObject({ x: -20, y: 6 });
  });

  it("halted by something in its way, it stops there", () => {
    const roam = new PetRoam(PET_ROAM, 14);
    let r: PetRoamStep | null = null;
    for (let i = 0; i < (PET_ROAM.after + 0.05) / DT; i++)
      r = roam.step(0, 0, -20, 6, DT);
    expect(r?.walking).toBe(true);
    roam.halt();
    expect(roam.step(0, 0, -20, 6, DT)?.walking).toBe(false);
  });

  it("two pets never wander in step", () => {
    const a = run(new PetRoam(PET_ROAM, 1), 20).steps;
    const b = run(new PetRoam(PET_ROAM, 2), 20).steps;
    const same = a.filter(
      (s, i) => s && b[i] && s.x === b[i]!.x && s.y === b[i]!.y,
    );
    expect(same.length).toBeLessThan(a.length / 4);
  });
});

describe("stroll", () => {
  it("walks at its pace and slows to a stop on the spot", () => {
    let p = { x: 0, y: 0 };
    p = stroll(p.x, p.y, 100, 0, 70, 0.1);
    expect(p.x).toBeCloseTo(7, 5);
    for (let i = 0; i < 400; i++) p = stroll(p.x, p.y, 100, 0, 70, DT);
    expect(p.x).toBeGreaterThan(99.9);
    expect(p.x).toBeLessThanOrEqual(100);
  });
  it("never overshoots", () => {
    const p = stroll(0, 0, 1, 0, 1000, 1);
    expect(p).toEqual({ x: 1, y: 0 });
  });
});
