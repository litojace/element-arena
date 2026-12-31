import { describe, expect, it } from "vitest";
import { ARENAS, type ArenaId, type Hazard } from "@arena/shared";
import {
  SINK_SECONDS,
  hushed,
  swellAt,
} from "../../apps/client/src/courts/court-water";
import { COURT_ART } from "../../apps/client/src/courts";
import type { CourtId } from "../../apps/client/src/arena-courts";

/** The courts' moving water (docs/water.md, "On a court"). */
const waterOf = (id: CourtId, layout = ARENAS[id as ArenaId]) =>
  COURT_ART[id].water?.(layout);

describe("a court's moving water", () => {
  it("comes from the layout's own ponds: none without them", () => {
    const marsh = ARENAS["tide-pools"];
    expect(waterOf("tide-pools", { ...marsh, hazards: [] })).toBeUndefined();
    const moved = marsh.hazards.map((h: Hazard) => ({ ...h, x: h.x + 50 }));
    const water = waterOf("tide-pools", { ...marsh, hazards: [moved[0]!] })!;
    const { x, y, radius } = moved[0]!;
    for (const s of water.swells)
      expect(Math.hypot(s.x - x, s.y - y)).toBeLessThan(radius);
    expect(water.swells.every((s) => s.pool === moved[0])).toBe(true);
  });

  it("is alive but quiet in a pond: two or three swells at a time", () => {
    const { swells } = waterOf("tide-pools")!,
      pond = swells.filter((s) => s.pool === swells[0]!.pool);
    for (let t = 0; t < 40; t += 0.13) {
      const up = pond.filter((s) => swellAt(s, t) > 0).length;
      expect(up).toBeGreaterThanOrEqual(2);
      expect(up).toBeLessThanOrEqual(3);
    }
  });

  it("lays few pixels at once: a phone pays for each", () => {
    // About 0.3 ms a frame on the software renderer (docs/water.md).
    const MOST = 14_000,
      view = { w: 800, h: 370 };
    const { swells, frame } = waterOf("tide-pools")!;
    let sum = 0,
      n = 0;
    for (const at of swells)
      for (let t = 0; t < 30; t += 3.7, n++)
        for (const s of swells)
          if (
            swellAt(s, t) > 0 &&
            Math.abs(s.x - at.x) < (view.w + frame.w) / 2 &&
            Math.abs(s.y - at.y) < (view.h + frame.h) / 2
          )
            sum += frame.w * frame.h;
    expect(sum / n).toBeLessThan(MOST);
  });

  it("never jumps from one frame to the next", () => {
    for (const s of waterOf("tide-pools")!.swells) {
      let was = swellAt(s, 0);
      for (let t = 0; t < s.every * 2; t += 1 / 30) {
        const now = swellAt(s, t);
        expect(Math.abs(now - was)).toBeLessThan(0.05);
        was = now;
      }
    }
  });

  it("lies still while its pond warns and bursts, with time to sink", () => {
    for (const pool of ARENAS["tide-pools"].hazards) {
      expect(hushed(pool, pool.warn + SINK_SECONDS + 0.1)).toBe(true);
      expect(hushed(pool, 0.01)).toBe(true);
      expect(hushed(pool, pool.period - 0.4)).toBe(true);
      expect(hushed(pool, pool.period * 0.8)).toBe(false);
    }
  });
});
