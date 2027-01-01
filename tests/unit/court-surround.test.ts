import { describe, expect, it } from "vitest";
import {
  COURT_APRON,
  COURT_BEYOND,
  MODELED_SURROUND_RECT,
  STANDS,
  SHARP_SIDE,
  SURROUND_DENSITY,
  SURROUND_RECT,
  sharpSides,
  surroundPieces,
  surroundStrips,
} from "../../apps/client/src/court-frame";

/*
 * The ground round a PvP court (arena-courts.ts) is drawn only where the
 * court's own pictures (the world beyond the stands, the stands, the floor
 * and the apron) don't cover: under them it would fill the phone's whole
 * screen once more every frame, a cost older Android GPUs pay per pixel
 * (CLAUDE.md, "Keeping battles smooth"; review, 4 Dec).
 */
const area = (r: { w: number; h: number }) => r.w * r.h;
const overlap = (
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

describe.each([
  ["painted by code", SURROUND_RECT],
  ["modeled in Blender", MODELED_SURROUND_RECT],
])("the ground round a court %s", (_, rect) => {
  const strips = surroundStrips(rect),
    top = STANDS + COURT_BEYOND;
  const band = {
    x: 0,
    y: -top,
    w: 1600,
    h: top + 900 + COURT_APRON,
  };
  it("never lies under the court's own pictures", () => {
    for (const s of strips) expect(overlap(s, band)).toBe(0);
  });
  it("covers everything else round the court, once", () => {
    for (const s of strips) expect(overlap(s, rect)).toBe(area(s));
    for (let i = 0; i < strips.length; i++)
      for (let j = i + 1; j < strips.length; j++)
        expect(overlap(strips[i], strips[j])).toBe(0);
    const covered = strips.reduce((n, s) => n + area(s), 0);
    expect(covered).toBe(area(rect) - area(band));
  });
});

/*
 * A court with crisp strips beside it (SHARP_SIDED) keeps them in the part of
 * the surround's picture that never shows, so they cost no memory.
 */
describe("the crisp strips beside a court", () => {
  const sides = sharpSides(),
    { bleed, wide } = SHARP_SIDE;
  const room = sides.map(({ from }) => ({
    x: from.x - bleed,
    y: from.y - bleed,
    w: from.w + 2 * bleed,
    h: from.h + 2 * bleed,
  }));
  it("lie where the picture never shows, clear of each other", () => {
    const shown = surroundPieces(MODELED_SURROUND_RECT).map((p) => p.from);
    const picture = {
      x: 0,
      y: 0,
      w: MODELED_SURROUND_RECT.w * SURROUND_DENSITY,
      h: MODELED_SURROUND_RECT.h * SURROUND_DENSITY,
    };
    room.forEach((r, i) => {
      expect(overlap(r, picture)).toBe(area(r));
      for (const s of shown) expect(overlap(r, s)).toBe(0);
      for (const other of room.slice(i + 1)) expect(overlap(r, other)).toBe(0);
    });
  });
  it("run down both long edges without a gap, undistorted", () => {
    for (const x of [-wide, 1600]) {
      const down = sides.filter((s) => s.at.x === x);
      down.forEach(({ at, from, density }, i) => {
        expect([from.w / at.w, from.h / at.h]).toEqual([density, density]);
        if (i) expect(at.y).toBe(down[i - 1].at.y + down[i - 1].at.h);
      });
      expect(down[0].at.y).toBeLessThanOrEqual(-STANDS);
      const last = down.at(-1)!.at;
      expect(last.y + last.h).toBe(900 + COURT_APRON);
    }
  });
  it("are drawn over the soft ones, and only where asked for", () => {
    const soft = surroundPieces(MODELED_SURROUND_RECT);
    expect(soft.map((p) => p.at)).toEqual(
      surroundStrips(MODELED_SURROUND_RECT),
    );
    expect(surroundPieces(MODELED_SURROUND_RECT, true)).toEqual([
      ...soft,
      ...sides,
    ]);
  });
});
