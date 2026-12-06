import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import {
  PET_PAINT_RES,
  petPaintRes,
} from "../../apps/client/src/pets/pet-paint";
import { PET_STAND_DROP } from "../../apps/client/src/pets/pet-art";
import { PET_MOVES, skeletonFor } from "../../apps/client/src/pets/pet-rig";
import { stageActs } from "../../apps/client/src/screens/pet-stage-rig";
import {
  drawPetParticles,
  type PetFx,
} from "../../apps/client/src/pets/pet-fx";

// Owner, 6 Dec: Sproutling stood over its shadow; pets read soft on a 3×
// phone; a tapped pet turned round; skins' effects showed only in the Shop.
const sproutling = PET_SKIN_BY_ID["pet-sproutling-classic"]!;
const quillpup = PET_SKIN_BY_ID["pet-quillpup-classic"]!;

describe("pets painted as finely as they show", () => {
  it("picks the finest paint a place needs, up to the finest there is", () => {
    expect(petPaintRes(1)).toBe(1.6);
    expect(petPaintRes(1.6)).toBe(1.6);
    expect(petPaintRes(2.6)).toBe(3.2);
    expect(petPaintRes(3.7)).toBe(4.8);
    expect(petPaintRes(7.5)).toBe(PET_PAINT_RES[PET_PAINT_RES.length - 1]);
  });
});

describe("Sproutling stands on its shadow", () => {
  it("moves down with its skeleton; the others stay", () => {
    expect(PET_STAND_DROP.sproutling).toBeGreaterThan(0);
    expect(PET_STAND_DROP.quillpup).toBe(0);
    expect(PET_STAND_DROP.shellkin).toBe(0);
    // Its feet's joints with it (86 in the drawing).
    expect(skeletonFor(sproutling, "front").footL!.pivot[1]).toBe(
      86 + PET_STAND_DROP.sproutling,
    );
    expect(skeletonFor(quillpup, "front").body!.pivot[1]).toBe(88);
  });
});

describe("a tapped pet hops, never turns round", () => {
  it("the Shop's stage never turns it to its side", () => {
    for (const flies of [true, false])
      for (const a of stageActs(sproutling, flies))
        expect(["trick", "fly"]).toContain(a.kind);
  });
  it("a tap, anywhere, never spins it: each species' own tap moves", () => {
    for (const species of ["sproutling", "quillpup", "shellkin"] as const) {
      expect(PET_MOVES[species].tap.length).toBeGreaterThan(0);
      expect(PET_MOVES[species].tap).not.toContain("spin");
    }
    const src = readFileSync("apps/client/src/plaza/plaza-scene.ts", "utf8");
    expect(src).toContain("PET_MOVES[pet.skin.species].tap");
  });
});

describe("a skin's particles on a canvas (pets/pet-fx.ts)", () => {
  const ctx = () => {
    const calls: number[][] = [];
    return {
      calls,
      g: {
        globalAlpha: 1,
        drawImage: (_i: unknown, x: number, y: number, w: number, h: number) =>
          calls.push([x, y, w, h]),
      } as unknown as CanvasRenderingContext2D,
    };
  };
  const fx = { particles: [{}, {}, {}, {}, {}] } as unknown as PetFx;
  it("still: every particle at its spot", () => {
    const { g, calls } = ctx();
    drawPetParticles(g, fx, 3, true);
    expect(calls).toHaveLength(5);
    const a = calls.map((c) => c.join());
    drawPetParticles(g, fx, 9, true);
    expect(calls.slice(5).map((c) => c.join())).toEqual(a);
  });
  it("live: they rise and fade, one after another", () => {
    const { g, calls } = ctx();
    drawPetParticles(g, fx, 0.4, false);
    const first = calls.map((c) => c[1]);
    calls.length = 0;
    drawPetParticles(g, fx, 1.1, false);
    expect(calls.map((c) => c[1])).not.toEqual(first);
    expect(calls.length).toBeGreaterThan(0);
  });
});
