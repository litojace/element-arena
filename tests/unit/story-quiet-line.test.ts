// The story's clouds give up when the line goes quiet, not when it is slow
// (apps/client/src/story/world/quiet-line.ts).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { watchLine } from "../../apps/client/src/story/world/quiet-line";

/** A file came, `transferSize` bytes of it over the network. */
let came: (transferSize: number) => void;
let watching: boolean;
beforeEach(() => {
  vi.useFakeTimers();
  watching = false;
  vi.stubGlobal(
    "PerformanceObserver",
    class {
      constructor(tell: (list: { getEntries(): unknown[] }) => void) {
        came = (transferSize) => tell({ getEntries: () => [{ transferSize }] });
      }
      observe() {
        watching = true;
      }
      disconnect() {
        watching = false;
      }
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const watched = () => {
  const line = watchLine(30_000);
  const quiet = vi.fn();
  void line.quiet.then(quiet);
  return { line, quiet };
};

describe("a wait for a slow line", () => {
  it("goes on for as long as files come, and ends once none has", async () => {
    const { quiet } = watched();
    for (let i = 0; i < 5; i++) {
      await vi.advanceTimersByTimeAsync(20_000);
      came(5_000);
    }
    expect(quiet).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(29_999);
    expect(quiet).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(quiet).toHaveBeenCalledOnce();
    expect(watching).toBe(false);
  });
  it("isn't kept up by files the browser already had, or that failed", async () => {
    const { quiet } = watched();
    await vi.advanceTimersByTimeAsync(20_000);
    came(0);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(quiet).toHaveBeenCalledOnce();
  });
  it("ends by the clock where files can't be watched", async () => {
    vi.stubGlobal("PerformanceObserver", undefined);
    const { quiet } = watched();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(quiet).toHaveBeenCalledOnce();
  });
  it("leaves nothing behind once stopped", async () => {
    const { line, quiet } = watched();
    line.stop();
    expect(watching).toBe(false);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(quiet).not.toHaveBeenCalled();
  });
});
