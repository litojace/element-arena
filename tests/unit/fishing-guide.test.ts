import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FISHING_GUIDE_KEY,
  firstFishing,
  rememberFishingGuide,
} from "../../apps/client/src/plaza/fishing-guide/first-time";
import { guideCards } from "../../apps/client/src/plaza/fishing-guide/cards";
import { steadyHold } from "../../apps/client/src/plaza/fishing-guide/gauge-demo";
import {
  PLAZA_FISHING,
  type PlazaProgress,
} from "../../packages/shared/src/plaza";
import {
  plazaFightStart,
  plazaFightStep,
} from "../../packages/shared/src/plaza-fight";

const progress = (fishBook?: Record<string, number>) =>
  ({ fishBook }) as unknown as PlazaProgress;

describe("the fishing guide opens by itself", () => {
  let kept: Map<string, string>;
  beforeEach(() => {
    kept = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("the first time: an empty book, on a device that never showed it", () => {
    expect(firstFishing(progress({}))).toBe(true);
    rememberFishingGuide();
    expect(kept.get(FISHING_GUIDE_KEY)).toBe("1");
    expect(firstFishing(progress({}))).toBe(false);
  });
  it("never for a player who has caught a fish, on this phone or another", () => {
    expect(firstFishing(progress({ "tide-guppy": 1 }))).toBe(false);
    // Past the day's limit a new kind is kept with a count of 0.
    expect(firstFishing(progress({ "tide-guppy": 0 }))).toBe(false);
  });
  it("never while the server hasn't said what they caught", () => {
    expect(firstFishing(null)).toBe(false);
    expect(firstFishing(progress())).toBe(false);
  });
  it("never where the device keeps nothing: it would open at each visit", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(firstFishing(progress({}))).toBe(false);
    expect(rememberFishingGuide).not.toThrow();
    warn.mockRestore();
  });
});

describe("the fishing guide's cards", () => {
  const card = (id: string) => guideCards().find((c) => c.id === id)!;
  it("are four at most, each with its picture saved", () => {
    expect(guideCards().length).toBeLessThanOrEqual(4);
    for (const { picture } of guideCards())
      expect(
        existsSync(
          fileURLToPath(
            new URL(
              `../../apps/client/src/plaza/fishing-guide/painted/fishing-guide-${picture}.webp`,
              import.meta.url,
            ),
          ),
        ),
        picture,
      ).toBe(true);
  });
  it("say the pond's own numbers", () => {
    expect(card("day").title).toContain(String(PLAZA_FISHING.perDay));
    expect(card("day").text).toContain(String(PLAZA_FISHING.perDay));
    expect(card("bite").text).toContain(
      `${PLAZA_FISHING.windowMs / 1000}\u00a0sec`,
    );
  });
});

describe("the guide's gauge", () => {
  it("shows a steady hand, the kind that lands a fish", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const f = plazaFightStart(seed, "common");
      let holding = false;
      while (f.result === "going") {
        holding = steadyHold(f, holding);
        plazaFightStep(f, holding);
      }
      expect(f.result, `seed ${seed}`).toBe("caught");
    }
  });
  it("lands the fish the guide shows, holding and letting go on the way", () => {
    const f = plazaFightStart(7, "rare"),
      holds: boolean[] = [];
    let holding = false;
    while (f.result === "going") {
      holding = steadyHold(f, holding);
      holds.push(holding);
      plazaFightStep(f, holding);
    }
    expect(f.result).toBe("caught");
    expect(holds).toContain(true);
    expect(holds).toContain(false);
  });
});
