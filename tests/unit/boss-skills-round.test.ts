// The bosses' small dots, rings and arcs: round to the eye, with few sides
// (apps/client/src/boss-skills/kit/round.ts).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { bow, sidesOf } from "../../apps/client/src/boss-skills/kit/round";

const SKILLS = join(__dirname, "../../apps/client/src/boss-skills");

describe("round things", () => {
  it("have the sides their size needs, and no more", () => {
    for (const r of [0.4, 2, 5, 20, 70, 180]) {
      const sides = sidesOf(r);
      expect(sides, `${r}`).toBeLessThan(100);
      // How far the middle of a side is from the true circle.
      expect(r * (1 - Math.cos(Math.PI / sides))).toBeLessThan(0.13);
    }
    expect(sidesOf(4)).toBeLessThan(16);
    expect(sidesOf(70, Math.PI / 2)).toBeLessThan(16);
  });
  it("draw an arc from its first end to its last", () => {
    const at: number[][] = [],
      pen = {
        beginPath: () => pen,
        strokePath: () => pen,
        moveTo: (x: number, y: number) => at.push([x, y]),
        lineTo: (x: number, y: number) => at.push([x, y]),
      };
    bow(pen as never, 100, 50, 40, 0, Math.PI);
    expect(at[0]).toEqual([140, 50]);
    expect(at.at(-1)![0]).toBeCloseTo(60);
    for (const [x, y] of at)
      expect(Math.hypot(x - 100, y - 50)).toBeCloseTo(40);
  });
  it("are never drawn with the hundred-sided arc", () => {
    const files = readdirSync(SKILLS, { recursive: true, encoding: "utf8" });
    for (const file of files.filter((f) => f.endsWith(".ts")))
      expect(readFileSync(join(SKILLS, file), "utf8"), file).not.toMatch(
        /\.arc\(/,
      );
  });
});
