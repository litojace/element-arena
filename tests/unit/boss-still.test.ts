// A redesigned boss as a still (boss-redesign/kit/still.ts) paints only what
// its pose shows. A piece is cut to what covers it, or to what it hangs
// behind, so those are painted with it or the page fails.
import { describe, expect, it } from "vitest";
import type { PieceSpec } from "../../apps/client/src/boss-redesign/kit/atlas";
import { piecesFor } from "../../apps/client/src/boss-redesign/kit/still";
import { LUMIWICK_A } from "../../apps/client/src/boss-redesign/lumiwick/design-a";
import { PRISMELL_A } from "../../apps/client/src/boss-redesign/prismell/design-a";

const piece = (name: string, more: Partial<PieceSpec> = {}): PieceSpec => ({
  name,
  box: [0, 0, 1, 1],
  q: 1,
  paint: () => {},
  ...more,
});
const names = (pieces: PieceSpec[]) => pieces.map((p) => p.name);

describe("the pieces of a boss's still", () => {
  it("are those it shows and what they are cut to, however far", () => {
    const page = [
      piece("tail", { hangs: { behind: "body", at: { x: 0, y: 0 } } }),
      piece("body", { under: ["collar"] }),
      piece("collar"),
      piece("other view"),
    ];
    expect(names(piecesFor(page, [{ piece: "tail" }]))).toEqual([
      "tail",
      "body",
      "collar",
    ]);
  });

  it("say which one a pose asks for that is not painted", () => {
    expect(() => piecesFor([piece("body")], [{ piece: "wing" }])).toThrow(
      /"wing"/,
    );
  });

  it.each([PRISMELL_A, LUMIWICK_A])(
    "of $name are all on its page",
    (design) => {
      const page = design.pieces();
      for (const { name } of page)
        expect(names(piecesFor(page, [{ piece: name }]))).toContain(name);
    },
  );
});
