import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { petLayers } from "../../apps/client/src/pets/pet-art";
import {
  IDENTITY,
  PetAnimator,
  decompose,
  mul,
  partsInOrder,
  skeletonFor,
  type Mat,
  type PetMoveInput,
} from "../../apps/client/src/pets/pet-rig";

// Pets move part by part, like fighters (pets/pet-rig.ts; owner, 4 Dec).

const skin = (id: string) => PET_SKIN_BY_ID[id];
const frame = (
  a: PetAnimator,
  t: number,
  o: Partial<PetMoveInput> = {},
): void =>
  a.step({
    dt: 1 / 60,
    t,
    speed: 0,
    flip: false,
    airborne: false,
    trick: null,
    trickP: 0,
    ...o,
  });
const near = (m: Mat | undefined, n: Mat, eps = 1e-9) =>
  !!m && m.every((v, i) => Math.abs(v - n[i]) < eps);

describe("a pet's skeleton", () => {
  it("has a joint for every part of every skin", () => {
    for (const s of Object.values(PET_SKIN_BY_ID)) {
      const sk = skeletonFor(s);
      for (const [layer] of petLayers(s, "t").layers)
        expect(sk[layer], `${s.id} ${layer}`).toBeDefined();
    }
  });

  it("hangs a hat on the head and a collar or cape on the body", () => {
    expect(skeletonFor(skin("pet-quillpup-inferno")).accBack!.parent).toBe(
      "head",
    );
    expect(skeletonFor(skin("pet-quillpup-super")).accBack!.parent).toBe(
      "body",
    );
    // A Sproutling is all head: its hats ride the body.
    expect(skeletonFor(skin("pet-sproutling-honeybee")).accBack!.parent).toBe(
      "body",
    );
  });
});

describe("at rest", () => {
  it("every part is where the art draws it", () => {
    const a = new PetAnimator(skin("pet-quillpup-classic"), 3);
    const m = a.matrices();
    for (const [bone, mat] of Object.entries(m))
      expect(near(mat, IDENTITY), bone).toBe(true);
  });
});

describe("walking", () => {
  it("steps one foot, then the other, and bobs", () => {
    const a = new PetAnimator(skin("pet-sproutling-classic"), 1);
    let leftUp = 0,
      rightUp = 0,
      both = 0,
      bob = 0;
    for (let f = 0; f < 120; f++) {
      frame(a, f / 60, { speed: 3 });
      const l = a.pose.footL.y < -0.5,
        r = a.pose.footR.y < -0.5;
      if (l) leftUp++;
      if (r) rightUp++;
      if (l && r) both++;
      bob = Math.min(bob, a.pose.body.y);
    }
    expect(leftUp).toBeGreaterThan(20);
    expect(rightUp).toBeGreaterThan(20);
    expect(both).toBe(0);
    expect(bob).toBeLessThan(-0.8);
  });

  it("steps faster as it goes faster", () => {
    const steps = (speed: number) => {
      const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
      let lifts = 0,
        was = false;
      for (let f = 0; f < 180; f++) {
        frame(a, f / 60, { speed });
        const up = a.pose.footL.y < -0.5;
        if (up && !was) lifts++;
        was = up;
      }
      return lifts;
    };
    expect(steps(3)).toBeGreaterThan(steps(1.2));
  });

  it("a Shellkin moves its legs in diagonal pairs", () => {
    const a = new PetAnimator(skin("pet-shellkin-classic"), 1);
    for (let f = 0; f < 40; f++) frame(a, f / 60, { speed: 2.5 });
    // Back left with front right, back right with front left.
    expect(Math.sign(a.pose.legBL.y) || 0).toBe(Math.sign(a.pose.footR.y) || 0);
    expect(Math.sign(a.pose.legBR.y) || 0).toBe(Math.sign(a.pose.footL.y) || 0);
  });

  it("its sprout swings back as it sets off and settles after it stops", () => {
    const a = new PetAnimator(skin("pet-sproutling-classic"), 1);
    let most = 0;
    for (let f = 0; f < 60; f++) {
      frame(a, f / 60, { speed: 3 });
      most = Math.max(most, a.pose.top.r);
    }
    expect(most).toBeGreaterThan(0.2);
    // Stopped: it swings past and settles to its idle sway (under 0.1).
    let t = 1;
    for (let f = 0; f < 150; f++) frame(a, (t += 1 / 60), { speed: 0 });
    expect(Math.abs(a.pose.top.r)).toBeLessThan(0.12);
  });
});

describe("alive as it stands", () => {
  it("blinks now and then, and opens its eyes again", () => {
    const a = new PetAnimator(skin("pet-shellkin-classic"), 9);
    let shut = 0;
    // Its first blink comes within 4 s, before any stretch (which shuts
    // its eyes longer, on purpose).
    for (let f = 0; f < 237; f++) {
      frame(a, f / 60);
      if (a.pose.eyes.sy < 0.4) shut++;
    }
    expect(shut).toBeGreaterThan(0);
    // A blink is quick: a few frames, not seconds.
    expect(shut).toBeLessThan(20);
    expect(a.pose.eyes.sy).toBeGreaterThan(0.9);
  });

  it("two pets don't blink together", () => {
    const blinks = (seed: number) => {
      const a = new PetAnimator(skin("pet-quillpup-classic"), seed);
      const at: number[] = [];
      for (let f = 0; f < 60 * 10; f++) {
        frame(a, f / 60);
        if (a.pose.eyes.sy < 0.2) at.push(f);
      }
      return at.join();
    };
    expect(blinks(1)).not.toBe(blinks(2));
  });

  it("breathes", () => {
    const a = new PetAnimator(skin("pet-sproutling-classic"), 1);
    const sy: number[] = [];
    for (let f = 0; f < 180; f++) {
      frame(a, f / 60);
      sy.push(a.pose.body.sy);
    }
    expect(Math.max(...sy) - Math.min(...sy)).toBeGreaterThan(0.02);
  });
});

describe("tricks and turns", () => {
  it("a cheer raises a Sproutling's arms in front of its body", () => {
    const s = skin("pet-sproutling-classic");
    const a = new PetAnimator(s, 1);
    for (let f = 0; f < 20; f++)
      frame(a, f / 60, { trick: "cheer", trickP: 0.5, airborne: true });
    expect(a.pose.armL.r).toBeGreaterThan(1.5);
    expect(a.pose.armR.r).toBeLessThan(-1.5);
    const parts = petLayers(s, "t").layers.map(([layer]) => ({ layer }));
    const order = partsInOrder(parts, a).map((p) => p.layer);
    expect(order.indexOf("armL")).toBeGreaterThan(order.indexOf("body"));
    // At rest the art's own order.
    const still = new PetAnimator(s, 1);
    expect(partsInOrder(parts, still).map((p) => p.layer)).toEqual(
      parts.map((p) => p.layer),
    );
  });

  it("a giggle shuts its eyes happily", () => {
    const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
    frame(a, 1, { trick: "giggle", trickP: 0.5 });
    expect(a.pose.eyes.sy).toBeLessThan(0.4);
  });

  it("turns round through a quick turn, not a jump", () => {
    const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
    const faces: number[] = [];
    for (let f = 0; f < 30; f++) {
      frame(a, f / 60, { flip: true });
      faces.push(a.face);
    }
    expect(faces.some((v) => v > -0.9 && v < 0.9)).toBe(true);
    expect(faces.at(-1)).toBe(-1);
  });

  it("the eyes and ears go with the head", () => {
    const a = new PetAnimator(skin("pet-quillpup-classic"), 1);
    a.pose.head.y = 3;
    const m = a.matrices();
    expect(m.eyes![5]).toBeCloseTo(3);
    expect(m.earL![5]).toBeCloseTo(3);
    expect(m.footL![5]).toBeCloseTo(0);
  });

  it("a long frame never throws a part off", () => {
    const a = new PetAnimator(skin("pet-sproutling-grove"), 1);
    frame(a, 0, { speed: 4 });
    a.step({
      dt: 2,
      t: 2,
      speed: 0,
      flip: true,
      airborne: true,
      trick: null,
      trickP: 0,
    });
    for (const j of Object.values(a.pose)) {
      expect(Math.abs(j.r)).toBeLessThan(1);
      expect(Math.abs(j.x) + Math.abs(j.y)).toBeLessThan(10);
    }
  });
});

describe("matrices", () => {
  it("compose and split back into turn and scale", () => {
    const r = 0.4,
      m = mul(
        [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 5, 6],
        [2, 0, 0, 3, 0, 0],
      );
    const d = decompose(m);
    expect(d.rotation).toBeCloseTo(r);
    expect(d.sx).toBeCloseTo(2);
    expect(d.sy).toBeCloseTo(3);
    expect(d.x).toBe(5);
    expect(d.y).toBe(6);
  });
});
