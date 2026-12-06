import { describe, expect, it } from "vitest";
import {
  fountainTime,
  gemFaces,
  jetHeight,
} from "../../apps/client/src/plaza/plaza-fountain-water";

/*
 * The wishing fountain's gem (owner, 6 Dec: it looked like a flat sheet of
 * paper as it turned): a cut stone turned in 3D, never a card edge-on.
 */
const width = (spin: number) => {
  const xs = gemFaces(spin).flatMap((f) => f.pts.map((p) => p[0]));
  return Math.max(...xs) - Math.min(...xs);
};

describe("the fountain's gem", () => {
  const turns = Array.from({ length: 360 }, (_, i) => (i / 360) * Math.PI * 2);

  it("keeps its width all the way round", () => {
    const widths = turns.map(width);
    expect(Math.min(...widths) / Math.max(...widths)).toBeGreaterThan(0.9);
  });

  it("shows several facets, some lit and some in shade, at every turn", () => {
    for (const spin of turns) {
      const faces = gemFaces(spin);
      expect(faces.length).toBeGreaterThanOrEqual(8);
      const lit = faces.map((f) => f.lit);
      expect(Math.max(...lit) - Math.min(...lit)).toBeGreaterThan(0.3);
    }
  });

  it("moves its highlight across the facets as it turns", () => {
    const brightest = (spin: number) =>
      gemFaces(spin).reduce((a, b) => (b.shine > a.shine ? b : a)).i;
    expect(new Set(turns.map(brightest)).size).toBeGreaterThanOrEqual(4);
  });
});

describe("the fountain's water", () => {
  it("holds still for Reduce motion", () => {
    expect(fountainTime(1, true)).toBe(fountainTime(99, true));
    expect(fountainTime(5, false)).toBe(5);
  });

  it("raises its jet on two beats that never repeat in a minute", () => {
    const h = Array.from({ length: 600 }, (_, i) => jetHeight(i / 10));
    expect(Math.min(...h)).toBeGreaterThan(30);
    expect(Math.max(...h)).toBeLessThan(60);
    // No exact repeat of the opening second within the minute.
    const first = h.slice(0, 10).join();
    for (let s = 1; s < 590; s++)
      expect(h.slice(s, s + 10).map(String).join()).not.toBe(first);
  });
});
