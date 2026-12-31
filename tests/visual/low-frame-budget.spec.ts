import { expect, test } from "@playwright/test";
import { closeContexts } from "./close-context";
import {
  filledArea,
  frameCost,
  watchFrameCost,
  type FrameCost,
} from "./frame-cost";
import { openHub, skipTour } from "./helpers";
import {
  REPLAY_HEROES,
  replayPage,
  settleFight,
  startFight,
  stepFight,
  type ReplayedFight,
} from "./replayed-fight";

/**
 * What four dressed fighters may cost at Low, the level weak phones play on.
 * Everybody wears an aura, a Mythic skin and a pet, attacks without a pause
 * and casts every skill, in the same seeded fight each time. Counted, not
 * timed, so a slow runner reads the same as a fast one
 * (docs/network-performance.md, "The same fight on two builds").
 *
 * If it fails: something now draws more at Low. Find the layer with
 * scripts/perf/battle-pace (`read-pace.py FILE layers 20`) and make it
 * lighter; never hide what a player wears.
 * LOW_BUDGET_MEASURE=1 prints the numbers instead.
 */
/**
 * About a sixth over what e7abe1e (24 Dec 2026) measured, a tenth for draws:
 * 99 draws, 1.7 and 2.8 megapixels. Two runs of one build differ by about 3%.
 */
const LIMITS = {
  /** Batches a frame, on average. */
  draws: 110,
  /** Canvas pixels filled a frame, counting each layer over the last (millions). */
  megapixels: 1.95,
  /** The same in the fight's heaviest frame. */
  peakMegapixels: 3.2,
};
/** Long enough for each fighter to cast all four skills. */
const TICKS = 240,
  EVERY = 6;

const megapixels = (cost: FrameCost) =>
  (filledArea(cost) * cost.w * cost.h) / 1e6;
const mean = (numbers: number[]) =>
  numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

test.afterEach(({ browser }) => closeContexts(browser));

for (const mode of ["teams", "ffa"] as const)
  test(`four dressed fighters at Low stay light to draw: ${mode}`, async ({
    browser,
  }) => {
    test.setTimeout(240_000);
    const fight: ReplayedFight = {
      mode,
      court: "frostbite-lake",
      heroes: REPLAY_HEROES[mode],
      level: "low",
      wears: {
        aura: "borealis-aura",
        skin: "pyranda-goldmend",
        pet: "pet-quillpup-cometking",
      },
      allWear: true,
    };
    const page = await replayPage(browser, fight.level);
    await page.clock.install();
    await skipTour(page);
    await openHub(page);
    await startFight(page, fight);
    await settleFight(page);
    await watchFrameCost(page);
    const frames: FrameCost[] = [];
    for (let tick = 0; tick < TICKS; tick += EVERY) {
      await stepFight(page, EVERY);
      frames.push(await frameCost(page, 0));
    }
    const cost = {
      draws: mean(frames.map((f) => f.draws)),
      megapixels: mean(frames.map(megapixels)),
      peakMegapixels: Math.max(...frames.map(megapixels)),
    };
    if (process.env.LOW_BUDGET_MEASURE) return console.log(mode, cost);
    // The fight was really drawn, dressed, before it counts as light.
    expect(cost.draws).toBeGreaterThan(40);
    for (const [name, limit] of Object.entries(LIMITS))
      expect(cost[name as keyof typeof cost], name).toBeLessThanOrEqual(limit);
  });
