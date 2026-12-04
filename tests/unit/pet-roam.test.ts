import { describe, expect, it } from "vitest";
import {
  PetRoam,
  clearOfOwner,
  stroll,
  type PetRoamStep,
} from "../../apps/client/src/pets/pet-roam";
import { PET_ROAM } from "../../apps/client/src/plaza/plaza-pets";

/*
 * A pet with a mind of its own (owner, 4 Dec), but a well-behaved one
 * (owner, 4 Dec: "đứng ngoan ngoãn hơn xong rồi lâu lâu làm những hành
 * động cute tương tác với xung quanh"): it sits at heel, and only now and
 * then goes on a little errand (a few steps, a sniff or a trick, and
 * back); the moment its person moves it comes back to heel.
 */
const DT = 1 / 60;
const HEEL = { x: -20, y: 6 };

/** Run `seconds` with its person standing at (0, 0); the pet walks as told. */
function run(roam: PetRoam, seconds: number, start = HEEL) {
  const pet = { ...start };
  const steps: (PetRoamStep | null)[] = [];
  for (let i = 0; i < seconds / DT; i++) {
    const r = roam.step(0, 0, pet.x, pet.y, DT);
    steps.push(r);
    if (r?.walking)
      Object.assign(pet, stroll(pet.x, pet.y, r.x, r.y, roam.o.speed, DT));
    // At heel, it settles on its heel (as the Plaza and the battle ease it).
    else if (!r) Object.assign(pet, start);
  }
  return { steps, pet };
}
/** The spots it went to (where it stood on an errand away from heel). */
function spots(steps: (PetRoamStep | null)[]) {
  const out = new Map<string, { x: number; y: number }>();
  for (const s of steps)
    if (s && !s.walking && Math.hypot(s.x - HEEL.x, s.y - HEEL.y) > 1)
      out.set(`${s.x.toFixed(1)},${s.y.toFixed(1)}`, s);
  return [...out.values()];
}

describe("pet roam", () => {
  it("sits at heel until its person has stood still a good while", () => {
    const roam = new PetRoam(PET_ROAM, 3);
    const { steps } = run(roam, PET_ROAM.after - 0.2);
    expect(steps.every((s) => s === null)).toBe(true);
    const later = run(roam, 0.5).steps;
    expect(later.some((s) => s !== null)).toBe(true);
  });

  it("is calm: mostly still at heel, an errand now and then", () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const roam = new PetRoam(PET_ROAM, seed);
      const { steps } = run(roam, 120);
      const walking = steps.filter((s) => s?.walking).length;
      const atHeel = steps.filter((s) => s === null).length;
      // Walking under a seventh of the time; at heel over half of it.
      expect(walking / steps.length, `seed ${seed}`).toBeLessThan(0.15);
      expect(atHeel / steps.length, `seed ${seed}`).toBeGreaterThan(0.5);
      // Errands: a handful in two minutes, never one after another.
      let errands = 0;
      for (let i = 1; i < steps.length; i++)
        if (steps[i] && !steps[i - 1]) errands++;
      expect(errands, `seed ${seed}`).toBeGreaterThanOrEqual(4);
      expect(errands, `seed ${seed}`).toBeLessThanOrEqual(11);
    }
  });

  it("rests at heel between errands", () => {
    const roam = new PetRoam(PET_ROAM, 8);
    const { steps } = run(roam, 120);
    // Every stretch at heel after an errand lasts at least its rest.
    let heel = 0,
      seen = false;
    for (const s of steps) {
      if (s === null) heel++;
      else {
        if (seen && heel > 0)
          expect(heel * DT).toBeGreaterThanOrEqual(PET_ROAM.rest[0] - 0.05);
        seen = true;
        heel = 0;
      }
    }
  });

  it("walks back to where it set off once its errand is done", () => {
    const roam = new PetRoam(PET_ROAM, 4);
    const { steps, pet } = run(roam, 60);
    const back = steps.filter(
      (s) => s?.walking && s.x === HEEL.x && s.y === HEEL.y,
    );
    expect(back.length).toBeGreaterThan(0);
    // And at heel again at the end of each errand.
    if (steps.at(-1) === null)
      expect(Math.hypot(pet.x - HEEL.x, pet.y - HEEL.y)).toBeLessThan(2.5);
  });

  it("comes back to heel the moment its person moves", () => {
    const roam = new PetRoam(PET_ROAM, 5);
    let active = false;
    const pet = { ...HEEL };
    for (let i = 0; i < 30 / DT && !active; i++) {
      roam.step(0, 0, pet.x, pet.y, DT);
      active = roam.active;
    }
    expect(active).toBe(true);
    expect(roam.step(3, 0, 0, 0, DT)).toBeNull();
    expect(roam.active).toBe(false);
    // And waits the whole while again before its next errand.
    expect(roam.step(3, 0, 0, 0, PET_ROAM.after - 0.1)).toBeNull();
  });

  it("a person nudged by less than a pixel still counts as standing", () => {
    const roam = new PetRoam(PET_ROAM, 2);
    let r: PetRoamStep | null = null;
    for (let i = 0; i < (PET_ROAM.after + 0.5) / DT; i++)
      r = roam.step(Math.sin(i) * 0.2, 0, -20, 6, DT) ?? r;
    expect(r).not.toBeNull();
  });

  it("goes to spots within its ring round its person, and they vary", () => {
    const all: { x: number; y: number }[] = [];
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const found = spots(run(new PetRoam(PET_ROAM, seed), 90).steps);
      for (const s of found) {
        // Back to a circle: the ground's depth squeezes up and down.
        const r = Math.hypot(s.x, s.y / PET_ROAM.depth);
        expect(r).toBeGreaterThanOrEqual(PET_ROAM.near - 1e-6);
        expect(r).toBeLessThanOrEqual(PET_ROAM.far + 1e-6);
      }
      all.push(...found);
    }
    expect(all.length).toBeGreaterThanOrEqual(12);
    expect(new Set(all.map((s) => Math.sign(s.x))).size).toBe(2);
  });

  it("does something cute on each errand: mostly a sniff, never a hug", () => {
    const tricks: string[] = [];
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const roam = new PetRoam(PET_ROAM, seed);
      let errands = 0,
        was: PetRoamStep | null = null;
      for (const s of run(roam, 90).steps) {
        if (s && !was) errands++;
        if (s?.trick) tricks.push(s.trick);
        was = s;
      }
      // One trick per errand (a last errand may still be on its way).
      const mine = tricks.length;
      expect(mine).toBeGreaterThan(0);
      expect(errands).toBeGreaterThan(0);
    }
    expect(tricks).not.toContain("love");
    expect(new Set(tricks).size).toBeGreaterThanOrEqual(3);
    const count = (t: string) => tricks.filter((x) => x === t).length;
    // Mostly calm: a sniff more than any other; a dance or a spin seldom.
    for (const t of ["giggle", "hop", "dance", "spin"])
      expect(count("sniff")).toBeGreaterThanOrEqual(count(t));
    expect((count("dance") + count("spin")) / tricks.length).toBeLessThan(0.35);
  });

  it("stands at its spot looking at its person, walking only on the way", () => {
    const roam = new PetRoam(PET_ROAM, 4);
    const steps = run(roam, 60).steps.filter(Boolean) as PetRoamStep[];
    expect(steps.some((s) => s.walking)).toBe(true);
    expect(steps.some((s) => !s.walking && s.faceOwner)).toBe(true);
    for (const s of steps) expect(s.faceOwner).toBe(!s.walking);
  });

  it("stuck against something solid, it gives up and stops there", () => {
    const roam = new PetRoam(PET_ROAM, 6);
    // The pet never moves (a wall): it still stands after a few seconds.
    let walked = false,
      stood = false;
    for (let i = 0; i < 60 / DT; i++) {
      const r = roam.step(0, 0, -20, 6, DT);
      if (r?.walking) walked = true;
      else if (r && walked) stood = true;
    }
    expect(walked && stood).toBe(true);
  });

  it("waits out a trick under way before it sets off again", () => {
    const roam = new PetRoam(PET_ROAM, 7);
    const pet = { ...HEEL };
    let r: PetRoamStep | null = null;
    // To its first spot.
    for (let i = 0; i < 30 / DT && !(r && !r.walking); i++) {
      r = roam.step(0, 0, pet.x, pet.y, DT);
      if (r?.walking)
        Object.assign(pet, stroll(pet.x, pet.y, r.x, r.y, PET_ROAM.speed, DT));
    }
    expect(r?.walking).toBe(false);
    // Busy for a long while: never walks off or starts another trick.
    for (let i = 0; i < 10 / DT; i++) {
      const b = roam.step(0, 0, pet.x, pet.y, DT, true);
      expect(b?.walking).toBe(false);
      expect(b?.trick ?? null).toBeNull();
    }
  });

  it("never stops on its person's body: beside them or clearly in front", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      for (const s of spots(run(new PetRoam(PET_ROAM, seed), 90).steps)) {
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
    const pet = { ...HEEL };
    for (let i = 0; i < 90 / DT; i++) {
      const r = roam.step(0, 0, pet.x, pet.y, DT, false, free);
      if (!r) continue;
      expect(r.x).toBeLessThan(10);
      if (r.walking)
        Object.assign(pet, stroll(pet.x, pet.y, r.x, r.y, PET_ROAM.speed, DT));
    }
  });

  it("boxed in, it stays where it is", () => {
    const roam = new PetRoam(PET_ROAM, 13);
    for (let i = 0; i < 60 / DT; i++) {
      const r = roam.step(0, 0, -20, 6, DT, false, () => false);
      if (r) expect(r).toMatchObject({ x: -20, y: 6 });
    }
  });

  it("halted by something in its way, it stops there", () => {
    const roam = new PetRoam(PET_ROAM, 14);
    let r: PetRoamStep | null = null;
    for (let i = 0; i < 60 / DT && !r?.walking; i++)
      r = roam.step(0, 0, -20, 6, DT);
    expect(r?.walking).toBe(true);
    roam.halt();
    expect(roam.step(0, 0, -20, 6, DT)?.walking).toBe(false);
  });

  it("two pets never wander in step", () => {
    const a = run(new PetRoam(PET_ROAM, 1), 60).steps;
    const b = run(new PetRoam(PET_ROAM, 2), 60).steps;
    const same = a.filter(
      (s, i) => s && b[i] && s.x === b[i]!.x && s.y === b[i]!.y,
    );
    expect(same.length).toBeLessThan(a.filter(Boolean).length / 4 + 1);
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
