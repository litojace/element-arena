import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  paintHorn,
  type HornShape,
} from "../../apps/client/src/boss-redesign/cragmuff/horns";
import { RAID } from "../../apps/client/src/boss-redesign/cragmuff/palette";
import type { Ctx } from "../../apps/client/src/boss-redesign/kit/brush";

const HORN: HornShape = { radius: 40, thick: 17, turns: 1.34, rings: 15 };

/** A Path2D that remembers the points it passes. */
class PathOfPoints {
  readonly points: string[] = [];
  moveTo(x: number, y: number) {
    this.points.push(`${x},${y}`);
  }
  lineTo(x: number, y: number) {
    this.moveTo(x, y);
  }
  quadraticCurveTo(_cx: number, _cy: number, x: number, y: number) {
    this.moveTo(x, y);
  }
  closePath() {}
}

/** The strokes of the horn's outline, as the points each one passes. */
function outlineOf(open: number) {
  const strokes: string[][] = [];
  const ctx = {
    strokeStyle: "",
    createLinearGradient: () => ({ addColorStop() {} }),
    fill() {},
    stroke(path: PathOfPoints) {
      if (this.strokeStyle === RAID.line) strokes.push(path.points);
    },
  };
  paintHorn(ctx as unknown as Ctx, { x: 0, y: 0, away: 1, open }, HORN, RAID);
  return strokes;
}

/** How many separate lines those strokes make, joined where they share a point. */
function separateLines(strokes: string[][]) {
  let lines: Set<string>[] = [];
  for (const points of strokes) {
    const touching = lines.filter((l) => points.some((p) => l.has(p)));
    const joined = new Set([...points, ...touching.flatMap((l) => [...l])]);
    lines = [...lines.filter((l) => !touching.includes(l)), joined];
  }
  return lines.length;
}

describe("Cragmuff's horns", () => {
  beforeEach(() => {
    vi.stubGlobal("Path2D", PathOfPoints);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // The two walls just stopped at the tip. On the far horn it lies over the
  // coil's own amber, so one wall showed as a stray dark line.
  it.each([
    ["open to us", 1],
    ["turned from us, as the far one", 0.62],
  ])("have one outline, closed round the tip: %s", (_, open) => {
    expect(separateLines(outlineOf(open))).toBe(1);
  });
});
