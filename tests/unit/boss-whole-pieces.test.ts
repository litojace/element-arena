// A boss piece kept in several cells, whole again for the canvas renderer
// (boss-redesign/kit/whole-pieces.ts). Drawn cell by cell, a comic showed a
// hair line across the 2.0 Lumiwick's brow, and a dark one with its far edge.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { layWhole } from "../../apps/client/src/boss-redesign/kit/whole-pieces";
import type { PageMap } from "../../apps/client/src/boss-redesign/kit/page";

const PAGES = "apps/client/src/boss-redesign/painted";
const pages = readdirSync(PAGES)
  .filter((file) => file.endsWith(".json"))
  .map((file): [string, PageMap] => [
    file,
    JSON.parse(readFileSync(`${PAGES}/${file}`, "utf8")),
  ]);

/** A frame reaches this far past its cell, at most (units). */
const LAP = 0.15;

describe.each(pages)("the whole pieces of %s", (_, { frames, splits }) => {
  const whole = layWhole(frames, splits);

  it("are one for each piece in several cells, on the page", () => {
    expect(Object.keys(whole.frames).sort()).toEqual(
      Object.keys(splits).sort(),
    );
    for (const [name, f] of Object.entries(whole.frames)) {
      expect(Math.min(f.x, f.y), name).toBeGreaterThan(0);
      expect(f.x + f.w, name).toBeLessThan(whole.width);
      expect(f.y + f.h, name).toBeLessThan(whole.height);
    }
  });

  it("have every cell where its own joint puts it", () => {
    let i = 0;
    for (const [name, further] of Object.entries(splits)) {
      const piece = whole.frames[name];
      for (const cell of [name, ...further].map((n) => frames[n])) {
        const move = whole.moves.find(
          (m) =>
            m.cell.x === Math.round(cell.x) && m.cell.y === Math.round(cell.y),
        )!;
        const at = (joint: number, from: number, own: number) =>
          (from - own) / piece.q - joint;
        expect(
          Math.abs(at(piece.ox, move.x, piece.x) + cell.ox),
          name,
        ).toBeLessThan(LAP);
        expect(
          Math.abs(at(piece.oy, move.y, piece.y) + cell.oy),
          name,
        ).toBeLessThan(LAP);
        i++;
      }
    }
    expect(whole.moves).toHaveLength(i);
  });
});
