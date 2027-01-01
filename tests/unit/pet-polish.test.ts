import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID, PET_SKINS } from "../../packages/shared/src/pets";
import {
  PET_PAINT_RES,
  petPaintRes,
} from "../../apps/client/src/pets/pet-paint";
import { PET_STAND_DROP, petSvg } from "../../apps/client/src/pets/pet-art";
import {
  PET_MOVES,
  petMoves,
  skeletonFor,
} from "../../apps/client/src/pets/pet-rig";
import { stageGreeting } from "../../apps/client/src/screens/pet-stage-rig";
import {
  drawPetParticles,
  type PetFx,
} from "../../apps/client/src/pets/pet-fx";
import { allAsVersion1Draws } from "./pet-cast";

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
  it("the stage's hello is each species' own, never a turn", () => {
    // (Owner, 7 Dec: "chỉ cần 1 hành động chào của riêng từng pet lúc bấm
    // chọn là đc rồi".)
    expect(stageGreeting(sproutling)).toBe("cheer");
    expect(stageGreeting(quillpup)).toBe("hop");
    for (const species of ["sproutling", "quillpup", "shellkin"] as const)
      expect(PET_MOVES[species].greet).not.toBe("spin");
    const src = readFileSync(
      "apps/client/src/screens/pet-stage-rig.ts",
      "utf8",
    );
    // Nothing plays of itself on the stage: no round of acts.
    expect(src).not.toMatch(/\.show\b/);
  });
  it("a tap, anywhere, never spins it: each species' own tap moves", () => {
    for (const species of ["sproutling", "quillpup", "shellkin"] as const) {
      expect(PET_MOVES[species].tap.length).toBeGreaterThan(0);
      expect(PET_MOVES[species].tap).not.toContain("spin");
    }
    // Every skin's taps (a Mythical's signature first: pet-rig.ts petMoves).
    for (const skin of PET_SKINS) {
      expect(petMoves(skin).tap.length).toBeGreaterThan(0);
      expect(petMoves(skin).tap).not.toContain("spin");
    }
    const src = readFileSync("apps/client/src/plaza/plaza-scene.ts", "utf8");
    expect(src).toContain("petMoves(pet.skin).tap");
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

// Owner, 6 Dec: Honeybee's four wings sat at its four corners and its
// stripes crossed its face, blush, mouth and arms. Now one pair of wings
// rises high on its back, and its stripes lie low on its belly.
describe("Honeybee's wings and stripes", () => {
  allAsVersion1Draws();
  const bee = PET_SKIN_BY_ID["pet-sproutling-honeybee"]!;
  for (const view of ["front", "side", "back"] as const)
    it(`its stripes stay under its blush and inside its arms (${view})`, () => {
      const svg = petSvg(bee, { scope: "bee", view });
      const d = svg.match(
        /<path d="([^"]+)" fill="none" stroke="[^"]+" stroke-width="2\.6"/,
      )![1]!;
      const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
      for (let i = 0; i < nums.length; i += 2) {
        // Its blush and mouth are at about y 63–68 (65.5–70.5 standing on
        // the ground, PET_STAND_DROP adds 2.5 outside this group); its arms
        // reach in to about x 31 and 69.
        expect(nums[i + 1], d).toBeGreaterThanOrEqual(73);
        expect(nums[i], d).toBeGreaterThanOrEqual(34);
        expect(nums[i], d).toBeLessThanOrEqual(68);
      }
    });
  it("one pair of wings, rising from its upper back (front)", () => {
    const svg = petSvg(bee, { scope: "bee2", view: "front" });
    const roots = [
      ...svg.matchAll(
        /<g transform="translate\(([\d.]+) ([\d.]+)\) rotate\(([-\d.]+)\)"><path d="M0 0 C/g,
      ),
    ];
    // Two wings a side, each pair from one root above its middle.
    expect(roots).toHaveLength(4);
    for (const r of roots) expect(Number(r[2])).toBeLessThan(46);
    expect(new Set(roots.map((r) => r[1])).size).toBe(2);
  });
});
