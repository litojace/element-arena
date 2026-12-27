import type { Page } from "@playwright/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RULES } from "../../packages/shared/src/index";
import { buildBattle } from "../../scripts/app-store/preview/battle-sim";
import { FIGHTS } from "../../scripts/app-store/preview/fights";
import {
  FPS,
  frameMs,
  freezeClock,
  step,
} from "../../scripts/app-store/preview/film";

// The App Store previews' fights (scripts/app-store/preview): a PvP round's
// clock must run down live on film. It once was reset to 1:24 after every
// tick (a stills trick), and every PvP clip showed a frozen 01:24.
describe("app preview fights", () => {
  for (const name of ["duel", "teams", "ffa"])
    it(`${name}: the round clock starts full and runs down`, () => {
      const { arena, tick } = buildBattle(FIGHTS[name].battle, 1);
      const left = () => arena.deadline - arena.time;
      expect(left()).toBeCloseTo(RULES.roundSeconds, 5);
      for (let t = 0; t < 3 * RULES.tick; t++) tick([]);
      expect(left()).toBeCloseTo(RULES.roundSeconds - 3, 1);
    });
});

// The film steps the page's clock in whole milliseconds (Playwright's clock
// has no finer step). Each frame's share must add up to exactly n/FPS
// seconds: rounding every frame to 34 ms ran the page 2% fast against the
// 30-a-second snapshots, and the fighters juddered on film.
describe("app preview frame clock", () => {
  it("steps whole milliseconds that add up to exactly n/FPS", () => {
    let total = 0;
    for (let n = 1; n <= 10 * FPS; n++) {
      const ms = frameMs(n);
      expect(Number.isInteger(ms)).toBe(true);
      total += ms;
      expect(Math.abs(total - (n * 1000) / FPS)).toBeLessThan(1);
    }
    expect(total).toBe(10_000);
  });
});

// Each frame takes this machine far longer to draw than it lasts on film. An
// ultimate's name that came up while a slow one was drawn started its second
// of animation near the end, and showed for a single, half-faded frame.
describe("app preview animations", () => {
  afterEach(() => vi.unstubAllGlobals());
  const animation = (currentTime: number) => ({ currentTime, pause() {} });

  it("start at 0, however long their first frame took to draw", async () => {
    const running = animation(250),
      shown = [running];
    vi.stubGlobal("document", { getAnimations: () => shown });
    vi.stubGlobal("window", {});
    const page = {
      clock: { pauseAt: async () => {}, runFor: async () => {} },
      evaluate: async (run: (arg: unknown) => unknown, arg: unknown) =>
        run(arg),
    } as unknown as Page;
    await freezeClock(page);
    await step(page);
    const late = animation(900);
    shown.push(late);
    await step(page);
    expect(late.currentTime).toBe(frameMs(2));
    expect(running.currentTime).toBe(250 + frameMs(1) + frameMs(2));
  });
});
