/**
 * Pictures of a move frame by frame with the dice loaded, so two checkouts
 * can be compared pixel by pixel (same-frames.py). Goes in scripts/effect-sheets/.
 *   MOVES=tidefin:ult ANGLES=0,90,200 GRAPHICS=low OUT=folder npx playwright test
 *   REDUCED=1 for Reduce motion.
 *   --config scripts/effect-sheets/playwright.config.ts same-frames
 */
import { test, type Browser } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { ULT_SLOT, type CharacterId } from "@arena/shared";
import {
  cast,
  castSeats,
  openMatch,
  seat,
  step,
  moveDistance,
  targetDistance,
  type Slot,
} from "./stage";

const OUT = process.env.OUT ?? "same-frames";
const MOVES = (process.env.MOVES ?? "tidefin:ult").split(",");
const ANGLES = (process.env.ANGLES ?? "0").split(",").map(Number);
const FRAMES = Number(process.env.FRAMES) || 66;
const EVERY = Number(process.env.EVERY) || 3;
const COURT = process.env.COURT ?? "frostbite-lake";
/** When the move is cast, on the page's own clock (ms). */
const CLOCK_AT = 240_000;
const AT = (process.env.AT ?? "700,480").split(",").map(Number);

const seeded = (browser: Browser) =>
  ({
    newContext: async (options: any) => {
      const context = await browser.newContext({
        ...options,
        ...(process.env.REDUCED ? { reducedMotion: "reduce" } : {}),
      });
      await context.addInitScript(() => {
        let seed = 0x5eed;
        (window as any).__reseed = () => (seed = 0x5eed);
        Math.random = () => {
          seed = (seed + 0x6d2b79f5) | 0;
          let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      });
      return context;
    },
  }) as unknown as Browser;

for (const move of MOVES)
  for (const angle of ANGLES)
    test(`frames of ${move} at ${angle}`, async ({ browser }) => {
      const [id, name] = move.split(":") as [CharacterId, string],
        slot: Slot =
          name === "ult" ? ULT_SLOT : name === "basic" ? name : Number(name),
        far = name === "ult" ? targetDistance(id) : moveDistance(id, slot),
        turn = (angle * Math.PI) / 180,
        page = await openMatch(seeded(browser)),
        pair = castSeats(id, Math.round(far * Math.cos(turn)));
      pair[1].dy = Math.round(far * Math.sin(turn));
      await seat(page, pair, { court: COURT, at: AT });
      const folder = `${OUT}/${id}-${name}-${angle}`;
      mkdirSync(folder, { recursive: true });
      // The water's chop goes by the page's clock: the same moment every time.
      const wait = await page.evaluate(
        (at) => at - performance.now(),
        CLOCK_AT,
      );
      if (wait < 0) throw new Error(`same-frames: ${-wait} ms past CLOCK_AT`);
      await page.clock.pauseAt((await page.evaluate(() => Date.now())) + wait);
      await step(page, 60);
      await page.evaluate(() => (window as any).__reseed());
      await cast(page, slot);
      for (let f = 0; f < FRAMES; f++) {
        await step(page, 1);
        if (f % EVERY === 0)
          await page.screenshot({
            path: `${folder}/${String(f).padStart(3, "0")}.png`,
            animations: "allow",
          });
      }
      await page.context().close();
    });
