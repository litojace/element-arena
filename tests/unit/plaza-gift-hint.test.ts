import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  GIFT_HINT_FRAME_MAX_MS,
  GIFT_HINT_KEY,
  GIFT_HINT_WAIT_MS,
  giftHint,
  type GiftHint,
} from "../../apps/client/src/plaza/plaza-gift-hint";

/** One frame of a Plaza drawing 50 times a second (a whole number of ms). */
const FRAME_MS = 20;
/** The Plaza is seen for `ms`, frame after frame. */
function see(hint: GiftHint, ms: number) {
  for (let at = 0; at < ms; at += FRAME_MS) hint.seen(FRAME_MS);
}
/** The frames it takes to wait the hint's wait, after the one that starts it. */
const WAIT_FRAMES = Math.ceil(GIFT_HINT_WAIT_MS / FRAME_MS);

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

  it("is said once the Plaza has been seen for a moment, and counted then", () => {
    const say = vi.fn();
    const hint = giftHint(say);
    hint.ask();
    // The first frame seen starts the wait.
    hint.seen(FRAME_MS);
    for (let i = 1; i < WAIT_FRAMES; i++) hint.seen(FRAME_MS);
    expect(say).not.toHaveBeenCalled();
    expect(kept.has(GIFT_HINT_KEY)).toBe(false);
    hint.seen(FRAME_MS);
    expect(say).toHaveBeenCalledTimes(1);
    expect(kept.get(GIFT_HINT_KEY)).toBe("1");
  });

  // The issue #1478: the wait was a clock started when the Plaza was whole,
  // and a slow machine spent it before the hub's cover was gone, or between
  // a tap on the Lobby and the Plaza hidden.
  it("waits for frames seen, however long the clock runs meanwhile", () => {
    const say = vi.fn();
    const hint = giftHint(say);
    hint.ask();
    // Whole, but under the cover: no frame is seen, however long.
    vi.advanceTimersByTime(60_000);
    expect(say).not.toHaveBeenCalled();
    expect(kept.has(GIFT_HINT_KEY)).toBe(false);
    // The first frame seen comes a long time after the one before it.
    hint.seen(60_000);
    expect(say).not.toHaveBeenCalled();
    // A page that stood still was not seen for all that time.
    hint.seen(60_000);
    expect(say).not.toHaveBeenCalled();
    const slowFrames = Math.ceil(GIFT_HINT_WAIT_MS / GIFT_HINT_FRAME_MAX_MS);
    for (let i = 2; i < slowFrames; i++) hint.seen(60_000);
    expect(say).not.toHaveBeenCalled();
    hint.seen(60_000);
    expect(say).toHaveBeenCalledTimes(1);
  });

  it("is not said while the Plaza is hidden, and waits for it again", () => {
    const say = vi.fn();
    const hint = giftHint(say);
    hint.ask();
    see(hint, GIFT_HINT_WAIT_MS - 100);
    hint.pause();
    vi.advanceTimersByTime(60_000);
    expect(say).not.toHaveBeenCalled();
    expect(kept.has(GIFT_HINT_KEY)).toBe(false);
    // Back and seen: the whole wait again, then the hint.
    hint.seen(FRAME_MS);
    for (let i = 1; i < WAIT_FRAMES; i++) hint.seen(FRAME_MS);
    expect(say).not.toHaveBeenCalled();
    hint.seen(FRAME_MS);
    expect(say).toHaveBeenCalledTimes(1);
  });

  it("is not due before there are boxes to toss", () => {
    const say = vi.fn();
    const hint = giftHint(say);
    see(hint, 60_000);
    expect(say).not.toHaveBeenCalled();
    expect(kept.has(GIFT_HINT_KEY)).toBe(false);
  });

  it("is said once: not again in this visit, nor on a device that had it", () => {
    const say = vi.fn();
    const hint = giftHint(say);
    hint.ask();
    hint.ask();
    see(hint, 60_000);
    hint.pause();
    see(hint, 60_000);
    expect(say).toHaveBeenCalledTimes(1);
    // The next visit, the same device.
    const next = giftHint(say);
    next.ask();
    see(next, 60_000);
    expect(say).toHaveBeenCalledTimes(1);
  });

  it("is not said by a closed Plaza", () => {
    const say = vi.fn();
    const hint = giftHint(say);
    hint.ask();
    see(hint, 1000);
    hint.stop();
    // (A frame already on its way can still come.)
    see(hint, 60_000);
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
    const say = vi.fn();
    const hint = giftHint(say);
    hint.ask();
    see(hint, 60_000);
    expect(say).not.toHaveBeenCalled();
  });
});
