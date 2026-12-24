import { describe, expect, it } from "vitest";
import {
  widthAcross,
  widthAlongRow,
  type AlphaMap,
} from "../visual/edge-width";

// Cragmuff's glow in a comic is caught by how wide its edge is. Read along a
// row, a clean edge that slants looks wide: its curlier fleece failed for its
// slant, with no glow on it (24 Dec 2026).

const SIZE = 200;
const MIDDLE = 100;

/** A body to the right of a straight edge through the middle that leans
 *  `lean` degrees; `alphaIn` is its alpha so many px inside the edge. */
function slab(lean: number, alphaIn: (inside: number) => number): AlphaMap {
  const a = (lean * Math.PI) / 180;
  const alpha = new Uint8ClampedArray(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++)
      alpha[y * SIZE + x] =
        255 * alphaIn((x - MIDDLE) * Math.cos(a) + (y - MIDDLE) * Math.sin(a));
  return { alpha, width: SIZE, height: SIZE };
}
const ramp = (px: number) => (inside: number) =>
  Math.max(0, Math.min(1, inside / px));
/** A pen line, clear to solid in two px. */
const CLEAN = ramp(2);
/** Eight px of soft glow. */
const SOFT = ramp(8);
/** An outline of its own, solid for five px, then a gap before the body. */
const DOUBLED = (inside: number) =>
  Math.max(Math.min(CLEAN(inside), CLEAN(9 - inside)), CLEAN(inside - 12));

const across = (map: AlphaMap) => widthAcross(map, MIDDLE, 1);
const alongRow = (map: AlphaMap) => widthAlongRow(map, MIDDLE, 1);
const LEANS = [0, 20, 40, 60, -20, -40, -60];

describe("how wide a cut-out's edge is", () => {
  it("read along a row, the same edge is wider the more it leans", () => {
    const upright = alongRow(slab(0, CLEAN));
    expect(alongRow(slab(60, CLEAN))).toBeGreaterThan(upright * 1.5);
    expect(alongRow(slab(-60, CLEAN))).toBeGreaterThan(upright * 1.5);
  });

  it("read straight across, it is as wide however it leans", () => {
    const widths = LEANS.map((lean) => across(slab(lean, CLEAN)));
    expect(Math.max(...widths)).toBeLessThanOrEqual(2.5);
  });

  it.each(LEANS)("still finds a glow and a second outline at %i°", (lean) => {
    const clean = across(slab(lean, CLEAN));
    expect(across(slab(lean, SOFT))).toBeGreaterThan(clean * 2.5);
    expect(across(slab(lean, DOUBLED))).toBeGreaterThan(clean * 2);
  });

  it("reads an edge from the right too", () => {
    const { alpha, ...size } = slab(30, CLEAN);
    const turned = { ...size, alpha: Array.from(alpha).reverse() };
    expect(widthAcross(turned, SIZE - 1 - MIDDLE, -1)).toBeCloseTo(
      across(slab(30, CLEAN)),
      0,
    );
  });

  it("says which row has nothing in it", () => {
    expect(() => across(slab(0, () => 0))).toThrow("row 100 is clear");
  });
});
