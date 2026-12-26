import { describe, expect, it } from "vitest";
import {
  MARK_LIFE,
  emberMark,
  fallingEmber,
  keepLandings,
  type Landing,
} from "../../apps/client/src/sky-terrace/ember-rain";

// Lumiwick's Ember Rain: a coal falls on each circle, and burns out where it
// landed. The circle keeps its own time (the server's); the coal follows it.
const warning = {
  id: 7,
  kind: "ember-rain",
  x: 600,
  y: 500,
  radius: 48,
  startedAt: 8.5,
  at: 10,
};

describe("an ember of the Ember Rain", () => {
  it("is seen over its circle from the moment it is warned", () => {
    // A warning's first cue: nobody waits for the coal to learn where it falls.
    expect(fallingEmber(warning, 8.49)).toBeUndefined();
    const seen = fallingEmber(warning, 8.6)!;
    expect(seen.alpha).toBeCloseTo(1);
    expect(warning.y - seen.y).toBeGreaterThan(90);
    expect(warning.y - seen.y).toBeLessThan(160);
    expect(Math.abs(seen.x - warning.x)).toBeLessThan(warning.radius);
  });

  it("sinks slowly, then drops onto the middle of its circle right on time", () => {
    const path = [1.4, 1, 0.6, 0.4, 0.2, 0].map((left) =>
      fallingEmber(warning, 10 - left)!,
    );
    for (let i = 1; i < path.length; i++) {
      expect(path[i].y).toBeGreaterThan(path[i - 1].y);
      expect(path[i].tail).toBeGreaterThanOrEqual(path[i - 1].tail);
    }
    // The drop, not the sinking, covers most of its height.
    expect(path[5].y - path[3].y).toBeGreaterThan(path[2].y - path[0].y);
    expect(path[5]).toMatchObject({ x: 600, y: 500 });
    expect(fallingEmber(warning, 10.01)).toBeUndefined();
  });

  it("floats over the target's name plate, and crosses it quickly", () => {
    // A raider's name and health bar stand 66 to 126 above their feet, on top
    // of everything: a coal behind them is not seen.
    let hidden = 0;
    for (let t = 8.5; t <= 10; t += 1 / 60) {
      const height = warning.y - fallingEmber(warning, t)!.y;
      if (height > 66 && height < 126) hidden += 1 / 60;
    }
    expect(hidden).toBeLessThan(0.24);
  });

  it("keeps its time when the warning is a short one", () => {
    const short = { ...warning, startedAt: 9.4 };
    expect(fallingEmber(short, 9.55)!.alpha).toBe(1);
    expect(fallingEmber(short, 9.55)!.y).toBeLessThan(500);
    expect(fallingEmber(short, 10)).toMatchObject({ x: 600, y: 500 });
  });

  it("moves without a jump, its tail back along its path", () => {
    let last = fallingEmber(warning, 8.5)!;
    for (let t = 8.5; t <= 10; t += 1 / 60) {
      const e = fallingEmber(warning, t)!;
      expect(e.y - last.y).toBeLessThan(12);
      expect(Math.abs(e.alpha - last.alpha)).toBeLessThan(0.25);
      last = e;
    }
    const e = fallingEmber(warning, 9.8)!;
    expect(Math.sign(e.turn)).toBe(Math.sign(e.x - warning.x));
    expect(Math.abs(e.turn)).toBeLessThan(Math.PI / 4);
  });

  it("leaves a mark only where it landed, inside its circle's edge", () => {
    const marks = new Map<number, Landing>();
    keepLandings(marks, [warning], 9.5);
    expect(emberMark(marks.get(7)!, 9.5)).toBeUndefined();
    keepLandings(marks, [], 10.05);
    const m = emberMark(marks.get(7)!, 10.05)!;
    expect(m.alpha).toBe(1);
    for (const f of m.flames)
      expect(Math.hypot(f.x - 600, f.y - 500)).toBeLessThan(48 * 0.7);
  });

  it("forgets a warning called off before its time, and an old mark", () => {
    const marks = new Map<number, Landing>();
    keepLandings(marks, [warning], 9.2);
    keepLandings(marks, [], 9.4); // the braziers brought Lumiwick down
    expect(marks.size).toBe(0);
    keepLandings(marks, [warning], 9.9);
    keepLandings(marks, [], 10 + MARK_LIFE + 0.1);
    expect(marks.size).toBe(0);
    keepLandings(marks, [warning], 9.9);
    keepLandings(marks, [], 1); // another fight starts its clock again
    expect(marks.size).toBe(0);
  });

  it("follows a warning whose time moved", () => {
    const marks = new Map<number, Landing>();
    keepLandings(marks, [warning], 9.2);
    keepLandings(marks, [{ ...warning, at: 9.4 }], 9.3);
    keepLandings(marks, [], 9.45);
    expect(emberMark(marks.get(7)!, 9.45)).toBeDefined();
  });

  it("dies down smoothly: its flames go before its soot, nothing blinks", () => {
    const l: Landing = { x: 600, y: 500, radius: 48, at: 10, seed: 7 };
    let last = emberMark(l, 10.12)!;
    for (let t = 10.12; t < 10 + MARK_LIFE; t += 1 / 60) {
      const m = emberMark(l, t)!;
      expect(m.alpha).toBeLessThanOrEqual(last.alpha);
      expect(last.alpha - m.alpha).toBeLessThan(0.05);
      expect(Math.abs(last.heat - m.heat)).toBeLessThan(0.05);
      last = m;
    }
    expect(emberMark(l, 11.2)!.flames.every((f) => f.s === 0)).toBe(true);
    expect(emberMark(l, 11.2)!.alpha).toBe(1);
    expect(last.alpha).toBeLessThan(0.05);
  });
});
