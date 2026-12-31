import type Phaser from "phaser";
import { describe, expect, it } from "vitest";
import { drawAnyParticle } from "../../apps/client/src/skins/skin-fx";

/** The discs a puff is drawn as: how wide and how dark each is. */
function discsOf(age: number, softPuffs?: boolean) {
  const discs: { r: number; alpha: number }[] = [];
  let alpha = 0;
  const g = {
    fillStyle: (_: number, a: number) => ((alpha = a), g),
    fillCircle: (_x: number, _y: number, r: number) => {
      discs.push({ r, alpha });
      return g;
    },
  };
  drawAnyParticle(
    g as unknown as Phaser.GameObjects.Graphics,
    // prettier-ignore
    { x: 0, y: 0, vx: 0, vy: 0, life: 0.9, size: 3, color: 0, shape: "puff", age },
    1,
    softPuffs,
  );
  return discs;
}
/** How dark they are together, `at` px from the middle. */
const darkness = (discs: ReturnType<typeof discsOf>, at: number) =>
  1 - discs.reduce((clear, d) => (d.r > at ? clear * (1 - d.alpha) : clear), 1);

// Seen close in a comic, a Void Knight's smoke was a flat grey disc with a
// hard edge behind its head, and read as a stain on the page (23 Dec).
describe("a puff seen close", () => {
  it("has no edge, and is as dark in its middle as a flat one", () => {
    const soft = discsOf(0.5, true);
    const reach = Math.max(...soft.map((d) => d.r));
    let last = darkness(soft, 0);
    expect(last).toBeCloseTo(0.35, 5);
    for (let at = 0; at <= reach; at += 0.1) {
      const here = darkness(soft, at);
      expect(last - here).toBeLessThan(0.08);
      last = here;
    }
    expect(last).toBeLessThan(0.08);
  });

  it("comes in from nothing", () => {
    expect(darkness(discsOf(0, true), 0)).toBe(0);
  });

  it("stays one disc in a fight, where it is a few pixels wide", () => {
    expect(discsOf(0.5)).toHaveLength(1);
  });
});
