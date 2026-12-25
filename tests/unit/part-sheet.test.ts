import { describe, expect, it } from "vitest";
import { partSheets } from "../../apps/client/src/animation/part-sheet";

// Every SVG image a page holds costs the browser time at every task it runs:
// a comic with a crowd loaded each part of each figure as its own, up to
// 1,000, and took most of its opening over that (23 Dec 2026).

const part = (key: string, inside: string, width = 100, height = 50) => ({
  asset: {
    key,
    width,
    height,
    url: `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="7 9 ${width} ${height}">${inside}</svg>`)}`,
  },
  scale: 2,
});
const many = (n: number) =>
  Array.from({ length: n }, (_, i) => part(`part-${i}`, "<path/>"));

describe("a sheet of rig parts", () => {
  it("holds two dozen parts in one drawing", () => {
    const sheets = partSheets(many(1000));
    expect(sheets.length).toBeLessThanOrEqual(Math.ceil(1000 / 24));
    expect(sheets.flatMap((s) => [...s.cells.keys()])).toEqual(
      many(1000).map((p) => p.asset.key),
    );
  });

  it("gives each a cell of its size that no other reaches into", () => {
    const parts = many(24).map((p, i) =>
      part(p.asset.key, "", 40 + i * 31, 90 - i * 3),
    );
    const [{ cells }] = partSheets(parts);
    const boxes = parts.map(({ asset }) => {
      const cell = cells.get(asset.key)!;
      expect(cell).toMatchObject({
        width: asset.width * 2,
        height: asset.height * 2,
      });
      return cell;
    });
    boxes.forEach((a, i) => {
      for (const b of boxes.slice(i + 1))
        expect(
          a.x + a.width <= b.x ||
            b.x + b.width <= a.x ||
            a.y + a.height <= b.y ||
            b.y + b.height <= a.y,
        ).toBe(true);
    });
  });

  it("is no longer on a side than an iPhone surely draws", () => {
    const big = Array.from({ length: 30 }, (_, i) =>
      part(`${i}`, "", 700, 600),
    );
    const sheets = partSheets(big);
    expect(sheets.flatMap((s) => [...s.cells.keys()])).toHaveLength(30);
    for (const { cells } of sheets)
      for (const { x, y, width, height } of cells.values())
        expect(Math.max(x + width, y + height)).toBeLessThanOrEqual(4096);
  });

  it("keeps each part's own gradients, though two name theirs alike", () => {
    const [{ svg }] = partSheets(
      ["red", "blue"].map((colour) =>
        part(
          colour,
          `<linearGradient id="g"><stop stop-color="${colour}"/></linearGradient><path fill="url(#g)"/><use href="#g"/>`,
        ),
      ),
    );
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(2);
    expect([...svg.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1])).toEqual(ids);
    expect([...svg.matchAll(/href="#([^"]+)"/g)].map((m) => m[1])).toEqual(ids);
  });

  it("draws a part whose style would reach the others by itself", () => {
    const light = part("light", "<style>*{visibility:hidden}</style>");
    const sheets = partSheets([many(1)[0], light, ...many(3).slice(1)]);
    expect(sheets.map((s) => [...s.cells.keys()])).toEqual([
      ["part-0"],
      ["light"],
      ["part-1", "part-2"],
    ]);
  });

  it("says which part it can't hold", () => {
    const broken = part("rig-odd", "");
    broken.asset.url = "odd.png";
    expect(() => partSheets([broken])).toThrow(/rig-odd/);
  });
});
