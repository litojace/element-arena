import { describe, expect, it } from "vitest";
import {
  COURT_APRON,
  SURROUND_RECT,
  SURROUND_STRIPS,
} from "../../apps/client/src/arena-courts";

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

describe("the ground round a court", () => {
  const band = {
    x: 0,
    y: SURROUND_RECT.y,
    w: 1600,
    h: -SURROUND_RECT.y + 900 + COURT_APRON,
  };
  it("never lies under the court's own pictures", () => {
    for (const s of SURROUND_STRIPS) expect(overlap(s, band)).toBe(0);
  });
  it("covers everything else round the court, once", () => {
    for (const s of SURROUND_STRIPS)
      expect(overlap(s, SURROUND_RECT)).toBe(area(s));
    for (let i = 0; i < SURROUND_STRIPS.length; i++)
      for (let j = i + 1; j < SURROUND_STRIPS.length; j++)
        expect(overlap(SURROUND_STRIPS[i], SURROUND_STRIPS[j])).toBe(0);
    const covered = SURROUND_STRIPS.reduce((n, s) => n + area(s), 0);
    expect(covered).toBe(area(SURROUND_RECT) - area(band));
  });
});
