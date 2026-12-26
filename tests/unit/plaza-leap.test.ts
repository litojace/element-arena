import { describe, expect, it } from "vitest";
import {
  LEAP_GONE,
  LEAP_SECONDS,
  leapPose,
} from "../../apps/client/src/plaza/plaza-leap";

// A caught fish's way in: to the belly, held in a paw, and gone in a fade.
const WATER = { x: 200, y: 50 },
  BELLY = { x: 40, y: 20 },
  FRAME = 1 / 60;
const frames = (still: boolean, from = WATER) =>
  Array.from({ length: Math.ceil(LEAP_GONE / FRAME) + 1 }, (_, i) =>
    leapPose(i * FRAME, from, BELLY, still),
  );

describe("a caught fish's way in", () => {
  it("leaves the water where it was hooked and is held at the belly for 0.4 s before its card", () => {
    const start = leapPose(0, WATER, BELLY, false);
    expect([start.x, start.y]).toEqual([WATER.x, WATER.y]);
    const held = leapPose(LEAP_SECONDS - 0.4, WATER, BELLY, false),
      card = leapPose(LEAP_SECONDS, WATER, BELLY, false);
    expect([card.x, card.y]).toEqual([held.x, held.y]);
    expect(held.x).toBeCloseTo(BELLY.x);
    expect(held.y).toBeCloseTo(BELLY.y);
    expect([held.held, held.paw]).toEqual([true, 1]);
    expect(card.alpha).toBe(1);
  });
  it("comes in on the water's side, never over the face above the belly", () => {
    for (const from of [WATER, { x: -120, y: 50 }])
      for (const p of frames(false, from))
        if (!p.held && p.y < BELLY.y - 22)
          expect(Math.abs(p.x - BELLY.x)).toBeGreaterThan(14);
  });
  it("leaps head first and lands with its face toward the water", () => {
    expect(leapPose(0, WATER, BELLY, false).facing).toBe(1);
    expect(leapPose(LEAP_SECONDS, WATER, BELLY, false).facing).toBeCloseTo(-1);
  });
  it("has the line let go before it is held", () => {
    for (const p of frames(false)) if (p.held) expect(p.line).toBe(0);
  });
  for (const still of [false, true])
    it(`never blinks and never jumps (Reduce motion ${still ? "on" : "off"})`, () => {
      const all = frames(still);
      for (let i = 1; i < all.length; i++) {
        expect(Math.abs(all[i].alpha - all[i - 1].alpha)).toBeLessThan(0.15);
        expect(
          Math.hypot(all[i].x - all[i - 1].x, all[i].y - all[i - 1].y),
        ).toBeLessThan(12);
      }
      expect(all.at(-1)!.alpha).toBe(0);
    });
  it("with Reduce motion only fades: it is in the paw from the first frame", () => {
    const all = frames(true);
    expect(all[0].alpha).toBe(0);
    expect(new Set(all.map((p) => `${p.x},${p.y},${p.turn}`)).size).toBe(1);
  });
});
