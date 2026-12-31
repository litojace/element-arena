// A comic's live cast makes room for the pages painted behind it on a slow
// phone (story/comic/live-frames.ts, pace.ts).
import { afterEach, describe, expect, it, vi } from "vitest";
import { LiveFrames } from "../../apps/client/src/story/comic/live-frames";
import { Pace } from "../../apps/client/src/story/comic/pace";

/** Frames drawn in the last of `seconds`, on a 60 Hz screen. */
function drawnInTheLast(seconds: number, eased: (now: number) => boolean) {
  let now = 0;
  const frames = new LiveFrames(() => eased(now));
  let drawn = 0;
  for (let i = 0; i < seconds * 60; i++) {
    now = (i * 1000) / 60;
    if (frames.draw(now) && i >= (seconds - 1) * 60) drawn++;
  }
  return drawn;
}

describe("a comic's live cast", () => {
  it("is drawn on every frame", () => {
    expect(drawnInTheLast(2, () => false)).toBe(60);
  });
  it("is drawn about ten times a second while eased", () => {
    const drawn = drawnInTheLast(2, () => true);
    expect(drawn).toBeGreaterThanOrEqual(8);
    expect(drawn).toBeLessThanOrEqual(10);
  });
  it("rests most of the time where a frame takes long, but never stands still", () => {
    /** Eased frames in 4 s when each holds the page up for `took` ms. */
    const over4s = (took: number) => {
      const frames = new LiveFrames(() => true);
      let drawn = 0;
      for (let now = 0; now < 4000;)
        if (frames.draw(now)) (drawn++, (now += took));
        else now += 1000 / 60;
      return drawn;
    };
    // (80 ms of work every 330 ms or so; 200 ms every 400.)
    expect(over4s(80)).toBeLessThanOrEqual(13);
    expect(over4s(80)).toBeGreaterThanOrEqual(11);
    expect(over4s(200)).toBeGreaterThanOrEqual(9);
  });
  it("is drawn on every frame again after it", () => {
    expect(drawnInTheLast(3, (now) => now < 1500)).toBe(60);
  });
});

describe("a comic's work behind what plays", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** A page whose idle moments come (true) or never do (false), in turn. */
  function pageWith(idle: readonly boolean[]) {
    let asked = 0;
    vi.stubGlobal("requestIdleCallback", (go: IdleRequestCallback) => {
      const didTimeout = !(idle[asked++] ?? true);
      setTimeout(() => go({ didTimeout, timeRemaining: () => 0 }), 0);
    });
  }
  /** Pauses `times`, each past the last one's slice. */
  async function work(pace: Pace, times: number) {
    for (let i = 0; i < times; i++) {
      await pace.pause();
      await new Promise((go) => setTimeout(go, 12));
    }
  }

  it("wants no room on a page with idle moments", async () => {
    pageWith([]);
    const pace = Pace.quiet();
    await work(pace, 4);
    expect(pace.wantsRoom).toBe(false);
  });
  it("wants none for one hitch", async () => {
    pageWith([false, true, false]);
    const pace = Pace.quiet();
    await work(pace, 4);
    expect(pace.wantsRoom).toBe(false);
  });
  it("wants room once the page keeps having none, and goes on wanting it", async () => {
    pageWith([false, false]);
    const pace = Pace.quiet();
    await work(pace, 2);
    expect(pace.wantsRoom).toBe(true);
    await work(pace, 2);
    expect(pace.wantsRoom).toBe(true);
  });
  it("wants room while a reader waits", () => {
    const pace = Pace.quiet();
    pace.hurry();
    expect(pace.wantsRoom).toBe(true);
    pace.relax();
    expect(pace.wantsRoom).toBe(false);
  });
});
