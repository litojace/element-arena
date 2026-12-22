import { describe, expect, it } from "vitest";
import {
  EMBER_FALL,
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
  at: 10,
};

describe("an ember of the Ember Rain", () => {
  it("falls faster and faster onto the middle of its circle, right on time", () => {
    expect(fallingEmber(warning, 10 - EMBER_FALL - 0.01)).toBeUndefined();
    const path = [0.9, 0.6, 0.3, 0].map((left) =>
      fallingEmber(warning, 10 - left * EMBER_FALL)!,
    );
    for (let i = 1; i < path.length; i++)
      expect(path[i].y).toBeGreaterThan(path[i - 1].y);
    expect(path[3].y - path[2].y).toBeGreaterThan(path[1].y - path[0].y);
    expect(path[3]).toMatchObject({ x: 600, y: 500 });
    expect(fallingEmber(warning, 10.01)).toBeUndefined();
  });

  it("trails its tail back the way it came, and fades in", () => {
    const e = fallingEmber(warning, 10 - EMBER_FALL * 0.5)!;
    // The tail points up (0) and leans to the side it falls from.
    expect(Math.sign(e.turn)).toBe(Math.sign(e.x - warning.x));
    expect(Math.abs(e.turn)).toBeLessThan(Math.PI / 4);
    expect(fallingEmber(warning, 10 - EMBER_FALL)!.alpha).toBe(0);
    expect(e.alpha).toBe(1);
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
