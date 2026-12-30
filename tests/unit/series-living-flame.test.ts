import { describe, expect, it } from "vitest";
import { onItsTail, strokesOf } from "../../scripts/series/engine/flame-art";
import {
  ASLEEP,
  burnt,
  type Burning,
} from "../../scripts/series/engine/living-flame";
import { movedTail, paceOf } from "../../scripts/series/engine/tail-moves";

const FLAME = { foot: { x: 0, y: 6 }, tall: 28 };
const TIP = { x: 4, y: -22 },
  LITTLE = { x: -3, y: -13 };
const FRAME = 1 / 30;
const frames = Array.from({ length: 300 }, (_, i) => i * FRAME);
const apart = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const tipAt = (t: number, more: Partial<Burning> = {}) =>
  burnt(FLAME, TIP, { t, ...more });

describe("a flame that burns", () => {
  it("is the game's own drawing when nothing stirs it", () => {
    for (const p of [TIP, LITTLE, FLAME.foot])
      expect(apart(burnt(FLAME, p, { t: 3.3, lively: 0 }), p)).toBeLessThan(
        1e-9,
      );
  });
  it("licks and sways about that shape, its foot still", () => {
    const tips = frames.map((t) => tipAt(t));
    for (const by of ["x", "y"] as const) {
      const all = tips.map((p) => p[by]),
        middle = all.reduce((a, b) => a + b) / all.length;
      expect(Math.max(...all) - Math.min(...all)).toBeGreaterThan(4);
      expect(Math.abs(middle - TIP[by])).toBeLessThan(1);
    }
    for (const t of frames)
      expect(apart(burnt(FLAME, FLAME.foot, { t }), FLAME.foot)).toBe(0);
  });
  it("never stands still for a fifth of a second, and never jumps", () => {
    for (const t of frames) {
      expect(apart(tipAt(t), tipAt(t + FRAME))).toBeLessThan(0.08 * 28);
      const later = [1, 2, 3, 4, 5, 6].map((i) => tipAt(t + i * FRAME));
      expect(Math.max(...later.map((p) => apart(p, tipAt(t))))).toBeGreaterThan(
        0.5,
      );
    }
  });
  it("doesn't lick with both its tongues at once", () => {
    const up = (p: { x: number; y: number }, t: number) =>
      p.y - burnt(FLAME, p, { t }).y;
    const against = frames.filter((t) => up(TIP, t) * up(LITTLE, t) < 0);
    expect(against.length).toBeGreaterThan(frames.length / 4);
  });
  it("is quieter asleep", () => {
    const far = (lively: number) =>
      Math.max(...frames.map((t) => apart(tipAt(t, { lively }), TIP)));
    expect(far(ASLEEP)).toBeLessThan(0.7 * far(1));
  });
  it("streams back from the way it goes, never flat", () => {
    const back = tipAt(1, { lively: 0, air: { x: -200, y: 0 } });
    expect(back.x).toBeLessThan(TIP.x - 12);
    expect(back.y).toBeLessThan(FLAME.foot.y - 8);
  });
});

describe("the air a tail's fire feels", () => {
  const MOVES = [{ at: 0, pose: { bends: [0, 20, 40] } }];
  it("comes from the way its bearer goes", () => {
    const { goes } = movedTail(MOVES, 1, {
      stands: (t) => ({ x: 300 * t, y: 5 }),
    });
    expect(goes!.body.x).toBeCloseTo(300);
    expect(goes!.body.y).toBeCloseTo(0);
    expect(goes!.own.x).toBeCloseTo(0);
  });
  it("is nothing of a change of place over a cut", () => {
    const at = (t: number) => ({ x: t < 1 ? 0 : 500 + 100 * (t - 1), y: 0 });
    for (const t of [1, 1.01, 1.1, 1.5])
      expect(paceOf(at, t, [1]).x).toBeCloseTo(100);
  });
});

describe("an outline as strokes", () => {
  it("knows the game's own, and says what it does not know", () => {
    expect(strokesOf("M168 104Q158 101 160 92Q161 87 165 85Z")).toHaveLength(4);
    expect(() => strokesOf("M0 0a4 4 0 0 0 1 1")).toThrow(/"a"/);
  });
});

describe("a flame from behind", () => {
  const flame = { shapes: [], foot: { x: 168, y: 104 }, tall: 19 };
  it("stands on its tail's end", () => {
    expect(onItsTail("pyranda up", flame, { x: 166, y: 107 })).toBe(flame);
  });
  it("is told of on the body's other side", () => {
    const mirrored = { ...flame, foot: { x: 32, y: 104 } };
    expect(() => onItsTail("pyranda up", mirrored, { x: 166, y: 107 })).toThrow(
      /pyranda up: its fire is 134 units off/,
    );
  });
});
