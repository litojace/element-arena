import { describe, expect, it } from "vitest";
import type { Ctx } from "../../scripts/app-store/compose";
import { SHOTS, page } from "../../scripts/app-store/strip";
import { hiddenEnds, roadRuns, roadY } from "../../scripts/app-store/road";
import {
  addSign,
  checkRoadEnds,
  clearSigns,
} from "../../scripts/app-store/road-ends";
import { seamProblems, type Picture } from "../../scripts/app-store/seam-check";

// The gold road over the App Store screenshots (docs/app-store-screenshots.md,
// "The road"): the store shows a gap between pictures, so the road must cross
// each seam level and in sight (owner, 21 Dec: it "doesn't match from one
// picture to the next"), and flow in between (owner, 22 Dec: they like the
// old curving road, not a straight one).
const SIZES = {
  iphone: { width: 2622, height: 1206, u: 12.06, ipad: false },
  ipad: { width: 2752, height: 2064, u: 20.64, ipad: true },
};
const seams = SHOTS.slice(1).map((_, k) => k + 1);
const PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

describe.each(Object.entries(SIZES))("the road on the %s", (_, size) => {
  it.each(seams)("crosses seam %i level, at one height", (k) => {
    const x = k * size.width;
    const y = roadY(size, x)!;
    for (const d of [-2, -1, 1, 2])
      expect(Math.abs(roadY(size, x + d * size.u)! - y)).toBeLessThan(
        0.2 * size.u,
      );
  });
  it.each(SHOTS.map((s, i) => [s.scene, i] as const))(
    "curves through the %s shot",
    (scene, index) => {
      // (The iPhone's Plaza is full-bleed: only the road's two ends show.)
      if (scene === "plaza" && !size.ipad) return;
      const heights = Array.from({ length: 101 }, (_, i) =>
        roadY(size, (index + i / 100) * size.width),
      ).filter((y) => y !== null);
      const swing = Math.max(...heights) - Math.min(...heights);
      expect(swing).toBeGreaterThan(0.1 * size.height);
    },
  );
  it("starts inside the first shot and ends inside the last", () => {
    const runs = roadRuns(size);
    expect(runs[0].x0).toBeGreaterThan(0.5 * size.width);
    expect(runs.at(-1)!.x1).toBeLessThan((SHOTS.length - 0.05) * size.width);
  });
  // page() throws when a sticker or a screen covers it at an edge, or when
  // an end of it peeks out from under its sign.
  it.each(SHOTS.map((s, i) => [s.scene, i] as const))(
    "is in sight at the edges of the %s shot, its hidden ends out of sight",
    (_scene, index) => {
      const c: Ctx = { ...size, shot: PIXEL, index, count: SHOTS.length };
      expect(() => page(c)).not.toThrow();
    },
  );
});

describe("checkRoadEnds", () => {
  const c: Ctx = { ...SIZES.ipad, shot: PIXEL, index: 0, count: SHOTS.length };
  const [end] = hiddenEnds(c);
  const sign = { name: "sign", ...end, w: 30 * c.u, h: 8 * c.u, rot: 7 };
  const check = (...signs: (typeof sign)[]) => {
    clearSigns();
    signs.forEach(addSign);
    return () => checkRoadEnds(c);
  };

  it("passes an end whole behind a tilted sign", () => {
    expect(check(sign)).not.toThrow();
  });
  it("names an end that peeks out from under its sign, or has none", () => {
    // The tip is 2.1 u either side: 2.5 u off the middle of an 8 u sign, it shows.
    const above = { ...sign, y: sign.y - 2.5 * c.u };
    expect(check(above)).toThrow(/shot 1 .*the road's end .* shows/);
    expect(check()).toThrow(/none here/);
  });
});

describe("seamProblems", () => {
  const [W, H, U] = [400, 1000, 10];
  const gold: [number, number, number] = [255, 212, 90];
  /** A plain picture with a road whose middle is at `y(x)`. */
  const picture = (
    y: (x: number) => number,
    back = [150, 90, 200],
  ): Picture => {
    const data = new Uint8Array(W * H * 4);
    for (let j = 0; j < H; j++)
      for (let x = 0; x < W; x++)
        data.set(
          [...(Math.abs(j - y(x)) < 1.2 * U ? gold : back), 255],
          (j * W + x) * 4,
        );
    return { width: W, height: H, data };
  };
  const check = (a: Picture, b: Picture) =>
    seamProblems(a, b, { gold, medallion: { y: 80, r: 150 } }).join("\n");
  const level = picture(() => 500);

  it("passes a level road over one backdrop", () => {
    expect(check(level, level)).toBe("");
  });
  it("does not take a gold speck beside the road for part of it", () => {
    const sparked = picture(() => 500);
    for (let x = 0; x < W; x++)
      for (const y of [519, 520])
        sparked.data.set([...gold, 255], (y * W + x) * 4);
    expect(check(sparked, level)).toBe("");
  });
  it("tells the road from a golden backdrop by its ink edges", () => {
    // Raid's orange into the story's green, 1 Jan: an olive gold.
    const olive = picture(() => 500, [240, 200, 80]);
    for (let x = 0; x < W; x++)
      for (let y = 479; y <= 521; y++)
        if (Math.abs(y - 500) >= 1.2 * U)
          olive.data.set([90, 80, 50, 255], (y * W + x) * 4);
    expect(check(olive, olive)).toBe("");
  });
  it("names a slope, a step, a gap and a color jump", () => {
    expect(
      check(
        picture((x) => 400 + x / 4),
        level,
      ),
    ).toMatch(/slopes on the left/);
    expect(
      check(
        level,
        picture(() => 520),
      ),
    ).toMatch(/2\.00 u higher/);
    expect(
      check(
        level,
        picture(() => -99),
      ),
    ).toMatch(/out of sight on the right/);
    expect(
      check(
        level,
        picture(() => 500, [200, 90, 60]),
      ),
    ).toMatch(/colors jump/);
  });
});
