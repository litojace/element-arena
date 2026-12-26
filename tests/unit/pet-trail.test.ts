import { describe, expect, it } from "vitest";
import { PetTrail } from "../../apps/client/src/pets/pet-trail";

// A Legendary's or a Mythical's trail in the Plaza (pets/pet-trail.ts).
const g = () => {
  const arcs: number[] = [];
  return {
    arcs,
    ctx: {
      globalAlpha: 1,
      fillStyle: "",
      beginPath() {},
      arc(_x: number, _y: number, r: number) {
        arcs.push(r);
      },
      fill() {},
    } as unknown as CanvasRenderingContext2D,
  };
};

describe("a pet's trail in the Plaza", () => {
  it("leaves dots as it runs, none standing, and they fade", () => {
    const trail = new PetTrail();
    const a = g();
    for (let i = 0; i < 30; i++) trail.step(1 / 60, i, 0, false);
    trail.draw(a.ctx, "#fff");
    expect(a.arcs).toHaveLength(0);
    for (let i = 0; i < 30; i++) trail.step(1 / 60, i, 0, true);
    const b = g();
    trail.draw(b.ctx, "#fff");
    // A dot every 0.09 s over half a second: about 6, each a glow and a middle.
    expect(b.arcs.length).toBeGreaterThanOrEqual(8);
    expect(b.arcs.length).toBeLessThanOrEqual(16);
    for (let i = 0; i < 60; i++) trail.step(1 / 60, 0, 0, false);
    const c = g();
    trail.draw(c.ctx, "#fff");
    expect(c.arcs).toHaveLength(0);
  });

  it("never holds more than its pool, however long it runs", () => {
    const trail = new PetTrail();
    for (let i = 0; i < 2000; i++) trail.step(1 / 60, i, 0, true);
    const a = g();
    trail.draw(a.ctx, "#fff");
    expect(a.arcs.length).toBeLessThanOrEqual(16);
  });
});
