import { afterEach, describe, expect, it, vi } from "vitest";
import { createPlazaRiver } from "../../apps/client/src/plaza/plaza-river";
import { RIVER_LAMPS } from "../../apps/client/src/plaza/plaza-surround";

// The Plaza's river (docs/water.md): stretches of the game's water laid end
// to end and carried east, never lines sliding in rows.
const PIECE = {};
vi.mock("../../apps/client/src/water/water-pictures", () => ({
  waterPiece: () => PIECE,
}));
afterEach(() => vi.unstubAllGlobals());

/** A 2D context that does nothing, but notes the river's own canvases as
 * they are laid, the pieces drawn, and any stroke. */
function scene() {
  const quiet = () => {
    const known: Record<string | symbol, unknown> = {
      getTransform: () => ({ a: 1 }),
      globalAlpha: 1,
    };
    return new Proxy(known, {
      get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {} })),
      set: (t, k, v) => ((t[k] = v), true),
    });
  };
  vi.stubGlobal("document", {
    createElement: () => {
      const g = quiet();
      return { width: 0, height: 0, getContext: () => g };
    },
  });
  const stretches: { x: number; w: number }[] = [];
  const seen = { pieces: 0, strokes: 0 };
  const g = quiet();
  g.drawImage = (cv: unknown, x: number, _: number, w: number) => {
    if (cv === PIECE) seen.pieces++;
    else stretches.push({ x, w });
  };
  g.stroke = () => void seen.strokes++;
  return { g: g as unknown as CanvasRenderingContext2D, stretches, seen };
}
/** Away from the boat, whose drawing has strokes of its own. */
const VIEW = { x0: 1000, x1: 2700 };
const LOOK = { low: false, calm: false, night: 0 };

describe("the river", () => {
  it("covers all of the view at every moment, and never jumps", () => {
    const river = createPlazaRiver();
    let last: number[] = [];
    // Past a whole stretch's drift, so the turn is in it.
    for (let time = 0; time < 160; time += 1 / 10) {
      const { g, stretches } = scene();
      river.draw(g, { ...LOOK, low: true, time }, VIEW);
      const at = [...stretches].sort((a, b) => a.x - b.x);
      let to = VIEW.x0;
      for (const { x, w } of at) {
        expect(x, `a gap at ${to}, ${time} s`).toBeLessThanOrEqual(to);
        to = Math.max(to, x + w);
      }
      expect(to, `${time} s`).toBeGreaterThanOrEqual(VIEW.x1);
      // Each stretch in view is a small step east of where one was.
      const inside = at.map(({ x }) => x).filter((x) => x > VIEW.x0 + 5);
      if (last.length)
        for (const x of inside)
          expect(
            last.some((was) => x - was >= 0 && x - was < 3),
            `a stretch jumped to ${x}, ${time} s`,
          ).toBe(true);
      last = at.map(({ x }) => x);
    }
  });

  it("draws no lines on its water", () => {
    const { g, seen } = scene();
    createPlazaRiver().draw(g, { ...LOOK, low: true, time: 3 }, VIEW);
    expect(seen.strokes).toBe(0);
  });

  it("has its lamps' light by night only, and none on Low", () => {
    const lamp = RIVER_LAMPS[0].x,
      view = { x0: lamp - 40, x1: lamp + 40 },
      drawn = (look: Partial<typeof LOOK>) => {
        const { g, seen } = scene();
        createPlazaRiver().lights(g, { ...LOOK, time: 4, ...look }, view);
        return seen.pieces;
      };
    expect(drawn({ night: 1 })).toBeGreaterThan(5);
    expect(drawn({ night: 0 })).toBe(0);
    expect(drawn({ night: 1, low: true })).toBe(0);
  });
});
