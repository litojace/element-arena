import { describe, expect, it, vi } from "vitest";
import { HOVERING } from "../../apps/client/src/creature-design";
import { Hover } from "../../apps/client/src/animation/hover";
import { FPS, heights, steps, type Stretch } from "./rig-heights";

/**
 * A floating champion comes down to sit and goes up again softly. It used to
 * lose its whole hover in the one frame it began to sit in, and have it back in
 * the first one after a knockout: up to 9 rig units (a champion is about 75
 * tall). Its fall is held by fainting.test.ts.
 */
vi.mock("phaser", () => ({ default: {} }));

/** Where the bob is as it begins matters: a few moments of it. */
const STARTS = [5000, 5700, 6400, 7100, 7800];
const STANDS: Stretch = { seconds: 1 };
const from = (at: number) => at * FPS - 1;

describe.each(HOVERING)("%s", (id) => {
  const all = (...stretches: Stretch[]) =>
    STARTS.map((start) => heights(id, stretches, start));

  it("never jumps as it sits down and gets up", () => {
    for (const h of all(STANDS, { seconds: 1, pose: { sit: true } }, STANDS))
      expect(Math.max(...steps(h))).toBeLessThan(1.4);
  });

  it("floats up again after a knockout, and is all the way up soon", () => {
    for (const h of all(STANDS, { seconds: 1, pose: { hp: 0 } }, STANDS)) {
      const up = h.slice(from(2));
      expect(Math.max(...steps(up))).toBeLessThan(1.4);
      expect(up[FPS / 2]).toBeGreaterThan(2);
    }
  });
});

describe("how much of its hover it has", () => {
  const sits = { seated: 1 },
    stands = { seated: 0 };
  it("is none for who walks", () => {
    expect(new Hover("voltkit").share(5000, stands)).toBe(0);
  });
  it("is none on a seat, and none more for being knocked out there", () => {
    const hover = new Hover("lumoth");
    expect(hover.share(5000, stands)).toBe(1);
    expect(hover.share(6000, sits)).toBe(0);
    expect(hover.share(6010, { seated: 1, out: 0 })).toBe(0);
  });
  it("is all of it in a scene that plays again from the start", () => {
    const hover = new Hover("lumoth");
    hover.share(9000, { seated: 0, out: 3 });
    expect(hover.share(1000, stands)).toBe(1);
  });
});
