// Whether a comic's pages, painted behind what plays, want its cast to rest:
// on a slow phone, or for a reader who waits (story/comic/pace.ts).
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pace } from "../../apps/client/src/story/comic/pace";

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
      await new Promise((go) => setTimeout(go, 25));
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
