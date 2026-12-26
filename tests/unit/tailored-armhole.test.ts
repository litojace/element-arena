import { describe, expect, it } from "vitest";
import type { Pt } from "../../apps/client/src/champion-redesign/kit";
import {
  armhole,
  type Sides,
} from "../../apps/client/src/skins/tailored/armhole";
import { openShoulders } from "../../apps/client/src/skins/tailored/bodice";

const INK = "#583610";
/** A sleeve down the viewer's right side, from the shoulder to the hem. */
const RIGHT: Sides = {
  upper: [
    [118, 114],
    [128, 119],
    [137, 127],
    [143, 138],
    [144, 146],
  ],
  lower: [
    [108, 128],
    [115, 132],
    [122, 138],
    [125, 143],
    [124, 150],
  ],
};
/** The heights a path passes through. */
const heights = (d: string) =>
  [...d.matchAll(/-?[\d.]+[ ,](-?[\d.]+)/g)].map(([, y]) => Number(y));

describe("a tailored sleeve is one garment with its bodice", () => {
  it("at the body's side it goes on under the bodice, line and all", () => {
    const { cut, inked, ends } = armhole(RIGHT, "under", INK);
    expect(inked).toBe(cut);
    expect(cut.upper).toEqual(RIGHT.upper);
    expect(ends).toBe("");
  });

  it("across the body both lines start down the sleeve, not round its root", () => {
    const { inked, ends } = armhole(RIGHT, "across", INK);
    expect(inked.upper[0][0]).toBeGreaterThan(RIGHT.upper[1][0]);
    expect(inked.lower[0][0]).toBeGreaterThan(RIGHT.lower[1][0]);
    expect(ends.match(/<path/g)).toHaveLength(2);
  });

  it("keeps each line whole down to the hem", () => {
    for (const sewn of ["under", "across"] as const) {
      const { inked } = armhole(RIGHT, sewn, INK);
      for (const side of ["upper", "lower"] as const) {
        const [x, y] = inked[side].at(-1)!,
          [hemX, hemY] = RIGHT[side].at(-1)!;
        expect(x, `${sewn} ${side}`).toBeCloseTo(hemX, 6);
        expect(y, `${sewn} ${side}`).toBeCloseTo(hemY, 6);
      }
    }
  });
});

// The body's own line stops at the armpit (champion-redesign/plush/soft.ts): a
// garment's, drawn closed, would cross the shoulder with ink.
describe("a bodice's outline", () => {
  /** Where the body's own line has run out. */
  const RUNS_OUT = 121;
  const CUT =
    "M82 106Q74 111 71.6 119Q66.8 134 68 149.6Q100 159 132 149.6Q133.2 134 128.4 119Q126 111 118 106Z";
  it("starts at the armpits, from nothing, and leaves the shoulders to a seam", () => {
    const { outline, ends, armholes } = openShoulders(CUT, INK);
    expect(Math.min(...heights(outline))).toBeGreaterThan(RUNS_OUT);
    expect(Math.min(...heights(ends))).toBeGreaterThan(RUNS_OUT);
    expect(ends.match(/<path/g)).toHaveLength(2);
    expect(Math.min(...heights(armholes))).toBeCloseTo(106);
  });
  it("says which cut has no armpit", () => {
    expect(() => openShoulders("M80 150L120 150L100 160Z", INK)).toThrow(
      /no armpit in the cut M80 150/,
    );
  });
});
