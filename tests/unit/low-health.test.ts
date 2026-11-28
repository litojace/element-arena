import { expect, it } from "vitest";
import { LOW_HEALTH, lowHealthNow } from "../../apps/client/src/low-health";

it("shows low health under a quarter and clears it at 30% or more", () => {
  expect(LOW_HEALTH).toEqual({ on: 0.25, off: 0.3 });
  // Coming down.
  expect(lowHealthNow(false, 100, 100)).toBe(false);
  expect(lowHealthNow(false, 25, 100)).toBe(false);
  expect(lowHealthNow(false, 24.9, 100)).toBe(true);
  // Healing a little does not clear it ...
  expect(lowHealthNow(true, 27, 100)).toBe(true);
  expect(lowHealthNow(true, 29.9, 100)).toBe(true);
  // ... 30% does, and then 27% is not low again until under 25%.
  expect(lowHealthNow(true, 30, 100)).toBe(false);
  expect(lowHealthNow(false, 27, 100)).toBe(false);
  // Down, or no full health known: never.
  expect(lowHealthNow(true, 0, 100)).toBe(false);
  expect(lowHealthNow(false, 10, 0)).toBe(false);
  expect(lowHealthNow(false, Number.NaN, 100)).toBe(false);
});
