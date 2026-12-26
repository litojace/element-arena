import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type Phaser from "phaser";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { startCharge, stopCharge } from "../../apps/client/src/fx-bits/charges";

const landslide = CHARACTERS.wombolder.skills[ULT_SLOT];
const newScene = () => ({}) as Phaser.Scene;

beforeEach(() => void vi.useFakeTimers({ now: 1000 }));
afterEach(() => void vi.useRealTimers());

it("a hit stops the charge that made it, not another running beside it", () => {
  const scene = newScene(),
    // Two run right together, one 90 behind the other in the next lane.
    behind = startCharge(scene, landslide, 0, 0, 0),
    ahead = startCharge(scene, landslide, 90, 60, 0);
  vi.advanceTimersByTime(100);
  // `ahead` has run 130 and meets someone just in front of it.
  expect(stopCharge(scene, landslide, 270, 50)).toBe(0);
  expect(ahead.hit).toBe(true);
  expect(ahead.stop).toBeLessThan(landslide.range);
  expect(behind.hit).toBe(false);
  expect(behind.stop).toBe(landslide.range);
  // The other's own hit then stops the other.
  vi.advanceTimersByTime(50);
  stopCharge(scene, landslide, 245, 0);
  expect(behind.hit).toBe(true);
});

it("a hit off every charge's way stops none", () => {
  const scene = newScene(),
    charge = startCharge(scene, landslide, 0, 0, 0);
  expect(stopCharge(scene, landslide, 100, 300)).toBeUndefined();
  expect(stopCharge(newScene(), landslide, 100, 0)).toBeUndefined();
  expect(charge.hit).toBe(false);
});
