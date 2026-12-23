import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  GIFT_HINT_KEY,
  GIFT_HINT_WAIT_MS,
  giftHint,
} from "../../apps/client/src/plaza/plaza-gift-hint";

/** A Plaza that is whole when the test says so. */
function plaza() {
  let waiters: (() => void)[] = [];
  return {
    whenWhole: (cb: () => void) => void waiters.push(cb),
    whole() {
      const waiting = waiters;
      waiters = [];
      for (const w of waiting) w();
    },
  };
}

describe("the gift boxes' hint", () => {
  let kept: Map<string, string>;
  beforeEach(() => {
    vi.useFakeTimers();
    kept = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("is said a moment after the Plaza is whole, and counted then", () => {
    const p = plaza(),
      say = vi.fn();
    giftHint(p.whenWhole, say, () => true).ask();
    // Under the cover, however long: nothing, and not counted as said.
    vi.advanceTimersByTime(60_000);
    expect(say).not.toHaveBeenCalled();
    expect(kept.has(GIFT_HINT_KEY)).toBe(false);
    p.whole();
    vi.advanceTimersByTime(GIFT_HINT_WAIT_MS - 1);
    expect(say).not.toHaveBeenCalled();
    expect(kept.has(GIFT_HINT_KEY)).toBe(false);
    vi.advanceTimersByTime(1);
    expect(say).toHaveBeenCalledTimes(1);
    expect(kept.get(GIFT_HINT_KEY)).toBe("1");
  });

  it("is not said while the Plaza is hidden, and waits for it again", () => {
    const p = plaza(),
      say = vi.fn();
    const hint = giftHint(p.whenWhole, say, () => true);
    hint.ask();
    p.whole();
    vi.advanceTimersByTime(GIFT_HINT_WAIT_MS - 1);
    hint.pause();
    vi.advanceTimersByTime(60_000);
    expect(say).not.toHaveBeenCalled();
    expect(kept.has(GIFT_HINT_KEY)).toBe(false);
    // Back and whole: the whole wait again, then the hint.
    p.whole();
    vi.advanceTimersByTime(GIFT_HINT_WAIT_MS - 1);
    expect(say).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(say).toHaveBeenCalledTimes(1);
  });

  it("is said once: not again in this visit, nor on a device that had it", () => {
    const p = plaza(),
      say = vi.fn();
    const hint = giftHint(p.whenWhole, say, () => true);
    hint.ask();
    hint.ask();
    p.whole();
    vi.advanceTimersByTime(GIFT_HINT_WAIT_MS);
    hint.pause();
    p.whole();
    vi.advanceTimersByTime(60_000);
    expect(say).toHaveBeenCalledTimes(1);
    // The next visit, the same device.
    const next = plaza();
    giftHint(next.whenWhole, say, () => true).ask();
    next.whole();
    vi.advanceTimersByTime(60_000);
    expect(say).toHaveBeenCalledTimes(1);
  });

  it("is not said while the Plaza is not what the player sees: the wait starts again", () => {
    const p = plaza(),
      say = vi.fn();
    let seen = false;
    giftHint(p.whenWhole, say, () => seen).ask();
    // Whole, but still under its cover when the wait ends.
    p.whole();
    vi.advanceTimersByTime(GIFT_HINT_WAIT_MS);
    expect(say).not.toHaveBeenCalled();
    expect(kept.has(GIFT_HINT_KEY)).toBe(false);
    // The next frame starts the whole wait again; the cover has gone.
    p.whole();
    seen = true;
    vi.advanceTimersByTime(GIFT_HINT_WAIT_MS - 1);
    expect(say).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(say).toHaveBeenCalledTimes(1);
    expect(kept.get(GIFT_HINT_KEY)).toBe("1");
  });

  it("is not said by a closed Plaza", () => {
    const p = plaza(),
      say = vi.fn();
    const hint = giftHint(p.whenWhole, say, () => true);
    hint.ask();
    p.whole();
    hint.stop();
    // (A frame already on its way can still call the waiters.)
    p.whole();
    vi.advanceTimersByTime(60_000);
    expect(say).not.toHaveBeenCalled();
    expect(kept.has(GIFT_HINT_KEY)).toBe(false);
  });

  it("is not said where nothing can be kept", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("no storage");
      },
      setItem: () => {
        throw new Error("no storage");
      },
    });
    const p = plaza(),
      say = vi.fn();
    giftHint(p.whenWhole, say, () => true).ask();
    p.whole();
    vi.advanceTimersByTime(60_000);
    expect(say).not.toHaveBeenCalled();
  });
});
