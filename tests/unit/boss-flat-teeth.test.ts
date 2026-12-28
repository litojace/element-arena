import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  flatRow,
  type FlatTooth,
  type Stretch,
} from "../../apps/client/src/boss-redesign/kit/flat-teeth";
import type { Pt } from "../../apps/client/src/boss-redesign/kit/view";

const REDESIGN = "apps/client/src/boss-redesign/";
const apart = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const middle = (a: Pt, b: Pt) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** Lips a boss's mood gives it: level, a hard frown, a grin, a lopsided one. */
const LIPS: Record<string, (u: number) => number> = {
  level: () => 0,
  frown: (u) => 7 * Math.abs(u) ** 1.7,
  grin: (u) => -6.5 * u * u,
  lopsided: (u) => 4 * u - 4 * u * u,
};
/** A cat has fangs (owner, 28 December): Inkpurr keeps two small upper ones, for good. */
const CAT = /^inkpurr(-pot)?\//;
/** Drawings with points of their own still, of designs being replaced; each goes with its design: this list only shrinks. */
const OWN_POINTS = [
  "lumiwick/face.ts",
  "own-kit/face.ts",
  "twins-plug/face.ts",
  "twins-plug/mouth.ts",
  "twins/face.ts",
];
const HALF = 20,
  LONG = 7;
const rowOn = (lip: (u: number) => number, stretch?: Stretch) =>
  flatRow((u, down) => ({ x: u * HALF, y: lip(u) + down * LONG }), stretch);
/** How wide its flat foot is, of its root; and how long it is. */
const footOf = ({ roots, feet: [[, , left], [right]] }: FlatTooth) =>
  apart(left, right) / apart(...roots);
const longOf = ({ roots, feet: [[, left], [, right]] }: FlatTooth) =>
  apart(middle(...roots), middle(left, right));

/** A file's code alone: a comment may say what a drawing must not look like. */
const codeOf = (file: string) =>
  readFileSync(REDESIGN + file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");

describe("a boss's teeth", () => {
  for (const [name, lip] of Object.entries(LIPS)) {
    it(`never narrow to a point on a ${name} lip`, () => {
      const row = rowOn(lip);
      expect(row).toHaveLength(6);
      for (const tooth of row) expect(footOf(tooth)).toBeGreaterThan(0.45);
    });
    it(`are each as long as the next on a ${name} lip`, () => {
      const long = rowOn(lip).map(longOf);
      for (const [i, one] of long.slice(1).entries())
        expect(Math.abs(one / long[i] - 1)).toBeLessThan(0.15);
    });
  }
  it("stand on one band without a gap, so a small row is not dots", () => {
    const row = rowOn(LIPS.frown);
    for (const [i, { band }] of row.slice(1).entries()) {
      const [, right, rightFoot] = row[i].band;
      expect(apart(band[0], right)).toBeLessThan(1e-6);
      expect(apart(band[3], rightFoot)).toBeLessThan(1e-6);
    }
  });
  it("leave out those a turned head hides", () => {
    const row = flatRow((u, down) => ({ x: u, y: down, facing: 0.3 - u }));
    expect(row.length).toBeGreaterThan(0);
    expect(row.length).toBeLessThan(6);
  });
  it("are drawn by no boss for itself, but the cat", () => {
    const own = readdirSync(REDESIGN, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".ts") && !file.startsWith("kit/"))
      .filter((file) =>
        /\bfang\b|paintFang|function tooth\b/i.test(codeOf(file)),
      );
    expect(
      own.filter((file) => !CAT.test(file) && !OWN_POINTS.includes(file)),
    ).toEqual([]);
  });
});
