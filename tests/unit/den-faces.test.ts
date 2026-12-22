import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  bareFace,
  wearFace,
  wearsFace,
} from "../../apps/client/src/story/den-keepers/faces";

/** As much of an element as a face needs: its classes. */
const element = () => {
  const has = new Set<string>();
  return {
    has,
    classList: {
      add: (c: string) => has.add(c),
      remove: (c: string) => has.delete(c),
    },
  } as unknown as HTMLElement & { has: Set<string> };
};
const worn = (el: { has: Set<string> }) => el.has.has("is-worn");

describe("a small Keeper's faces", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("goes on at its moment, and off in time to have faded by its end", () => {
    const keeper = element(),
      eyes = element();
    wearFace(keeper, [eyes], 1000, 400);
    vi.advanceTimersByTime(399);
    expect([worn(eyes), wearsFace(keeper)]).toEqual([false, true]);
    vi.advanceTimersByTime(1);
    expect(worn(eyes)).toBe(true);
    vi.advanceTimersByTime(909);
    expect(worn(eyes)).toBe(true);
    vi.advanceTimersByTime(1);
    expect(worn(eyes)).toBe(false);
    expect(wearsFace(keeper)).toBe(false);
  });

  it("is one at a time: a new one takes the last one off, and its end", () => {
    const keeper = element(),
      eyes = element(),
      grin = element();
    wearFace(keeper, [eyes], 500);
    vi.advanceTimersByTime(300);
    wearFace(keeper, [grin], 1000);
    expect([worn(eyes), worn(grin)]).toEqual([false, true]);
    // When the first would have come off.
    vi.advanceTimersByTime(400);
    expect(worn(grin)).toBe(true);
  });

  it("taken off, one that was still to come never comes", () => {
    const keeper = element(),
      eyes = element();
    wearFace(keeper, [eyes], 500, 200);
    bareFace(keeper);
    vi.advanceTimersByTime(1000);
    expect(worn(eyes)).toBe(false);
  });
});
