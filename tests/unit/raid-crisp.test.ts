import { describe, expect, it } from "vitest";
import { RULES, type Rect } from "@arena/shared";
import { MODELED_RAID_RECT } from "../../apps/client/src/court-frame";
import {
  paintJobDensity,
  paintJobSize,
  worldCrisp,
  type WorldJob,
} from "../../apps/client/src/court-paint/jobs";
import {
  CRISP_BLEED,
  CRISP_RAIDS,
  crispPieces,
} from "../../apps/client/src/courts/raid-crisp";
import { MODELED_ARENAS } from "../../apps/client/src/courts/modeled-raid";
import type { RaidWorldId } from "../../apps/client/src/world-art";

/*
 * A raid arena's crisp strips (courts/raid-crisp.ts) lie in the part of the
 * world's picture that its floor covers, so they cost no memory.
 */
const overlap = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const job: WorldJob = { kind: "raid-world", world: "lagoon" };
const pieces = crispPieces();
const room = pieces.map(({ from }) => ({
  x: from.x - CRISP_BLEED,
  y: from.y - CRISP_BLEED,
  w: from.w + 2 * CRISP_BLEED,
  h: from.h + 2 * CRISP_BLEED,
}));

describe("a raid arena's crisp strips", () => {
  it("lie where its picture never shows, clear of each other", () => {
    const s = paintJobDensity(job);
    const { x, y } = MODELED_RAID_RECT;
    const hole = {
      x: -x * s,
      y: -y * s,
      w: RULES.width * s,
      h: RULES.height * s,
    };
    room.forEach((r, i) => {
      expect(overlap(r, hole)).toBeCloseTo(r.w * r.h);
      for (const other of room.slice(i + 1)) expect(overlap(r, other)).toBe(0);
    });
    const { width, height } = paintJobSize(job);
    expect([width, height]).toEqual([1620, 810]);
  });
  it("are whole px, undistorted, and finer than the picture round them", () => {
    for (const { at, from, density } of pieces) {
      for (const v of Object.values(from))
        expect(Number.isInteger(v)).toBe(true);
      expect(from.w / at.w).toBeCloseTo(density);
      expect(from.h / at.h).toBeCloseTo(density);
      expect(density).toBeGreaterThan(1.5 * paintJobDensity(job));
    }
  });
  it("run along the back edge and both sides without a gap, off the floor", () => {
    const floor = { x: 0, y: 0, w: RULES.width, h: RULES.height };
    for (const { at } of pieces) expect(overlap(at, floor)).toBe(0);
    const ends = { back: ["x", "w"], left: ["y", "h"], right: ["y", "h"] };
    for (const [along, [from, long]] of Object.entries(ends) as [
      string,
      ["x", "w"] | ["y", "h"],
    ][]) {
      const row = pieces.filter((p) => p.along === along).map(({ at }) => at);
      row.slice(1).forEach((at, i) => {
        expect(at[from]).toBe(row[i][from] + row[i][long]);
      });
      expect(row[0][from]).toBeLessThanOrEqual(0);
      const last = row.at(-1)!;
      expect(last[from] + last[long]).toBeGreaterThanOrEqual(
        along === "back" ? RULES.width : RULES.height,
      );
    }
  });
  it("are only shown for an arena whose picture has them", () => {
    expect(worldCrisp(job)).toEqual(pieces);
    for (const world of Object.keys(MODELED_ARENAS) as RaidWorldId[])
      if (!CRISP_RAIDS.has(world))
        expect(worldCrisp({ kind: "raid-world", world })).toEqual([]);
  });
});
