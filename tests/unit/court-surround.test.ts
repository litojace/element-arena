import { describe, expect, it } from "vitest";
import {
  COURT_APRON,
  COURT_BEYOND,
  MODELED_SURROUND_RECT,
  STANDS,
  SURROUND_RECT,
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
