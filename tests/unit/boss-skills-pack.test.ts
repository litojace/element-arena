import { expect, it } from "vitest";
import { pack } from "../../scripts/boss-skills/paint/pack";

/*
 * How the raid bosses' effect sheets are laid out
 * (scripts/boss-skills/paint/pack.ts): a sheet's empty part is memory a phone
 * holds all fight.
 */
const GAP = 2,
  sizes = [
    ...Array.from({ length: 16 }, (_, i) => ({ w: 206 - i * 3, h: 188 - i })),
    ...Array.from({ length: 9 }, (_, i) => ({ w: 478, h: 92 + i * 10 })),
    ...Array.from({ length: 6 }, (_, i) => ({ w: 92 + i * 5, h: 518 })),
  ];

it("lays every picture clear of the others, inside the sheet", () => {
  const { places, width, height } = pack(sizes, 2048, GAP);
  expect(places).toHaveLength(sizes.length);
  for (const [i, a] of places.entries()) {
    const { w, h } = sizes[i];
    expect(Math.min(a.x, a.y)).toBeGreaterThanOrEqual(GAP);
    expect(a.x + w + GAP).toBeLessThanOrEqual(width);
    expect(a.y + h + GAP).toBeLessThanOrEqual(height);
    for (const [j, b] of places.entries())
      if (j > i)
        expect(
          a.x + w + GAP <= b.x ||
            b.x + sizes[j].w + GAP <= a.x ||
            a.y + h + GAP <= b.y ||
            b.y + sizes[j].h + GAP <= a.y,
          `${i} and ${j}`,
        ).toBe(true);
  }
});
it("starts every picture on whole pixels at three quarters and half size", () => {
  for (const { x, y } of pack(sizes, 2048, GAP).places)
    expect([x % 4, y % 4]).toEqual([0, 0]);
});
it("leaves little of the sheet empty", () => {
  const { width, height } = pack(sizes, 2048, GAP),
    used = sizes.reduce((sum, { w, h }) => sum + w * h, 0);
  expect(used / (width * height)).toBeGreaterThan(0.88);
});
it("says so when a picture is wider than a sheet may be", () => {
  expect(() => pack([{ w: 300, h: 40 }], 256, GAP)).toThrow("308 px across");
});
