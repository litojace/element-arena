import { describe, expect, it } from "vitest";
import {
  LEAP_GONE,
  LEAP_SECONDS,
  leapPose,
} from "../../apps/client/src/plaza/plaza-leap";

// A caught fish's way in: into the paws, held, and gone in a fade.
const WATER = { x: 200, y: 50 },
  ME = { x: 40, y: 20, z: 0 },
  FRAME = 1 / 60;
const frames = (still: boolean, from = WATER) =>
  Array.from({ length: Math.ceil(LEAP_GONE / FRAME) + 1 }, (_, i) =>
    leapPose(i * FRAME, from, ME, still),
  );

describe("a caught fish's way in", () => {
  it("leaves the water where it was hooked and is held by the paws for 0.4 s before its card", () => {
    const start = leapPose(0, WATER, ME, false);
    expect([start.x, start.y]).toEqual([WATER.x, WATER.y]);
    const held = leapPose(LEAP_SECONDS - 0.4, WATER, ME, false),
      card = leapPose(LEAP_SECONDS, WATER, ME, false);
    expect([card.x, card.y]).toEqual([held.x, held.y]);
    expect(Math.abs(card.x - ME.x)).toBeLessThan(35);
    expect(card.y).toBeLessThan(ME.y);
    expect(card.alpha).toBe(1);
  });
  it("is held on the water's side, whichever side that is", () => {
    const right = leapPose(LEAP_SECONDS, WATER, ME, false),
      left = leapPose(LEAP_SECONDS, { x: -120, y: 50 }, ME, false);
    expect(right.x - ME.x).toBeGreaterThan(0);
    expect(left.x - ME.x).toBe(ME.x - right.x);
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
  it("with Reduce motion only fades: it is in the paws from the first frame", () => {
    const all = frames(true);
    expect(all[0].alpha).toBe(0);
    expect(new Set(all.map((p) => `${p.x},${p.y},${p.turn}`)).size).toBe(1);
  });
});
