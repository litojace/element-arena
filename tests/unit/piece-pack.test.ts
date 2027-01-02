import { describe, expect, it } from "vitest";
import { inShelves, tucked } from "../../apps/client/src/courts/piece-pack";

const piece = (w: number, h: number, i: number) => ({
  name: `p${i}`,
  x: 0,
  y: 0,
  w,
  h,
  paint: () => {},
});
const pieces = (...sizes: [number, number][]) =>
  sizes.map(([w, h], i) => piece(w, h, i));
type Packed = ReturnType<typeof tucked>;

const overlaps = ({ spots }: Packed) =>
  spots.some((a, i) =>
    spots
      .slice(i + 1)
      .some(
        (b) =>
          a.x < b.x + b.pw &&
          b.x < a.x + a.pw &&
          a.y < b.y + b.ph &&
          b.y < a.y + a.ph,
      ),
  );
const inside = ({ spots, width, height }: Packed) =>
  spots.every((s) => s.x + s.pw <= width && s.y + s.ph <= height);

describe("a modeled sheet's pieces", () => {
  const towersAndLanterns = pieces(
    [270, 300],
    [148, 200],
    [170, 210],
    [56, 76],
    [56, 76],
    [56, 76],
  );

  it("tucks small ones under shorter ones, none over another", () => {
    const row = inShelves(towersAndLanterns, 1),
      sheet = tucked(towersAndLanterns, 1);
    expect(sheet.height).toBe(row.height);
    expect(sheet.width).toBe(272 + 150 + 172);
    expect(sheet.width).toBeLessThan(row.width);
    expect(sheet.spots).toHaveLength(towersAndLanterns.length);
    expect(overlaps(sheet)).toBe(false);
    expect(inside(sheet)).toBe(true);
  });

  it("lays them in the painted zones' shelves where nothing fits under", () => {
    const even = pieces([900, 300], [900, 290], [900, 280], [400, 270]);
    expect(tucked(even, 1)).toEqual(inShelves(even, 1));
  });

  it("keeps them apart over more than one shelf", () => {
    const many = pieces(
      ...Array.from({ length: 40 }, (_, i): [number, number] => [
        60 + ((i * 97) % 300),
        40 + ((i * 61) % 260),
      ]),
    );
    const sheet = tucked(many, 1);
    expect(overlaps(sheet)).toBe(false);
    expect(inside(sheet)).toBe(true);
    const px = ({ width, height }: Packed) => width * height;
    expect(px(sheet)).toBeLessThanOrEqual(px(inShelves(many, 1)));
  });
});
