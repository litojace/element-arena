import { describe, expect, it } from "vitest";
import {
  FloorMarks,
  MOST,
} from "../../apps/client/src/floor-marks/floor-marks";
import type {
  MarkLook,
  MarkView,
} from "../../apps/client/src/floor-marks/mark";
import {
  broken,
  forks,
  longCrack,
} from "../../apps/client/src/floor-marks/cracks";
import { patchesOn } from "../../apps/client/src/floor-marks/patches";
import { torn } from "../../apps/client/src/floor-marks/shapes";

const FRAME = 1 / 60;
/** A floor whose marks say how they were painted in the last frame. */
function floor(plain = false) {
  const marks = new FloorMarks();
  let seen: MarkView[] = [];
  const look: MarkLook = { life: 2, paint: (_g, m) => void seen.push(m) };
  return {
    add: (x: number, more = {}) =>
      marks.add({ look, x, y: 0, r: 40, ...more }, plain),
    /** Lets this much time pass, frame by frame; what the last one painted. */
    after(seconds: number) {
      for (let t = 0; t < Math.max(1, Math.round(seconds / FRAME)); t++) {
        seen = [];
        marks.paint({} as never, FRAME, plain);
      }
      return seen;
    },
  };
}
const alphaAt = (seen: MarkView[], x: number) =>
  seen.find((m) => m.x === x)?.alpha ?? 0;

/** What adding up sines and cosines may be out by, px. */
const ROUNDING = 1e-6;

describe("marks on the floor", () => {
  it("come with the blow, stay, and fade without a jump", () => {
    const f = floor();
    f.add(0);
    const shown = Array.from({ length: 125 }, () => alphaAt(f.after(FRAME), 0));
    expect(shown[0]).toBeGreaterThan(0);
    expect(shown[6]).toBe(1);
    expect(shown[70]).toBe(1);
    expect(shown[124]).toBe(0);
    for (let i = 7; i < shown.length; i++)
      expect(Math.abs(shown[i] - shown[i - 1])).toBeLessThan(0.05);
  });

  it.each([
    ["in full", false, MOST.full],
    ["where little is drawn", true, MOST.plain],
  ])(
    "the oldest makes room with a fade when there are too many, %s",
    (_, plain, most) => {
      const f = floor(plain);
      for (let i = 0; i <= most; i++) f.add(i * 200);
      const soon = f.after(0.2);
      expect(soon).toHaveLength(most + 1);
      expect(alphaAt(soon, 0)).toBeGreaterThan(0);
      expect(alphaAt(soon, 0)).toBeLessThan(1);
      expect(alphaAt(soon, 200)).toBe(1);
      expect(f.after(0.4)).toHaveLength(most);
    },
  );

  it("one struck over gives way, so they never pile up dark", () => {
    const f = floor();
    f.add(0);
    f.after(0.5);
    f.add(10);
    f.add(120);
    const later = f.after(0.6);
    expect(later.map((m) => m.x)).toEqual([10, 120]);
  });

  it("is called plain on Low and with Reduce motion", () => {
    const f = floor(true);
    f.add(0);
    expect(f.after(FRAME)[0].plain).toBe(true);
  });
});

describe("the shapes of marks stay inside the hit, a true circle", () => {
  const out = (p: { x: number; y: number }) => Math.hypot(p.x, p.y);
  it.each([0, 1, 2, 3])("cut %i", (way) => {
    for (const r of [26, 60, 130, 240]) {
      for (const p of torn(r, way * 53))
        expect(out(p)).toBeLessThanOrEqual(r + ROUNDING);
      for (const arms of [5, 6, 8])
        for (const { line } of [
          ...forks(r, way * 43 + 5, arms),
          ...broken(r, way * 41 + 3, arms).cracks,
        ])
          for (const p of line)
            expect(out(p)).toBeLessThanOrEqual(r + ROUNDING);
      for (const { line } of longCrack(r, 0, 300, way * 41))
        for (const p of line)
          expect(Math.abs(p.y)).toBeLessThanOrEqual(r + ROUNDING);
    }
  });

  it.each([0, 0.3, 0.8, 1.2])(
    "patches on a cone %f rad to either side (0: all round)",
    (spread) => {
      const ground = { r: 270, angle: 2.2, spread };
      for (const seed of [0, 61, 122, 183])
        for (const { outline } of patchesOn(ground, seed, 26))
          for (const p of outline) {
            expect(out(p)).toBeLessThanOrEqual(ground.r + ROUNDING);
            if (spread)
              expect(
                Math.cos(Math.atan2(p.y, p.x) - ground.angle),
              ).toBeGreaterThanOrEqual(Math.cos(spread + 0.01));
          }
    },
  );
});
