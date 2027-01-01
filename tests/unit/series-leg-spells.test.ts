import { describe, expect, it } from "vitest";
import { spellsOfLegs, type LegLineAt } from "../../scripts/series/leg-lines";

/** A round edge, and a line along it that is as thick all round. */
const EDGE = Array.from({ length: 60 }, (_, i) => ({
  x: Math.cos((i / 60) * Math.PI * 2),
  y: Math.sin((i / 60) * Math.PI * 2),
}));
const lineAt = (frame: number, thick: number, name = "a leg"): LegLineAt => {
  const over = EDGE.map(() => thick),
    joined = over.map((it) => 1 - it),
    covered = over.map(() => false);
  return { frame, name, edge: EDGE, over, past: over, joined, covered };
};

describe("the lines round soft legs, frame after frame", () => {
  it("finds one that is there all at once, in any order of frames", () => {
    const spells = spellsOfLegs([lineAt(8, 1), lineAt(7, 0), lineAt(6, 0)]);
    expect(spells.map(({ from, to }) => [from, to])).toEqual([[8, 8]]);
  });
  it("compares no leg with another's, nor over a gap or a cut", () => {
    expect(spellsOfLegs([lineAt(1, 0), lineAt(2, 1, "another")])).toEqual([]);
    expect(spellsOfLegs([lineAt(1, 0), lineAt(3, 1)])).toEqual([]);
    expect(spellsOfLegs([lineAt(1, 0), lineAt(2, 1)], new Set([2]))).toEqual(
      [],
    );
  });
});
