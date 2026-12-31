// Once it has celebrated, the champion on the results stands still and only
// waves (animation/calm-ending.ts; owner, 31 Dec 2026). Looked at on the canvas
// the player sees, over more than one wave.
import { expect, test, type Page } from "@playwright/test";
import { ENDS, PHONE, SIZE, playOut } from "../../scripts/results-2-0/ends";
import { pauseClock } from "./paused-clock";

test.use({ viewport: SIZE, isMobile: true, hasTouch: true });

const end = (name: string) => ENDS.find((e) => e.name === name)!;
/** Settled by then, whatever it does (ms); and how long it is watched. */
const SETTLED = 4_500,
  WATCHED = 9_000,
  STEP = 150;

/**
 * How much of the canvas ever changed while it was watched (0 to 1): the band
 * its feet and shadow stand in, and all that is above it.
 */
async function changed(page: Page) {
  const look = (first: boolean) =>
    page.evaluate((first) => {
      const w = window as any,
        canvas = document.querySelector<HTMLCanvasElement>(
          ".rx-scene .rx-actor canvas",
        )!,
        { width, height } = canvas,
        copy = document.createElement("canvas");
      copy.width = width;
      copy.height = height;
      const ctx = copy.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(canvas, 0, 0);
      const { data } = ctx.getImageData(0, 0, width, height);
      if (first) w.__calm = { data, moved: new Uint8Array(width * height) };
      const { data: was, moved } = w.__calm;
      let top = height,
        bottom = 0;
      for (let i = 0; i < width * height; i++) {
        if (was[i * 4 + 3] > 200) {
          top = Math.min(top, Math.floor(i / width));
          bottom = Math.max(bottom, Math.floor(i / width));
        }
        for (let c = 0; c < 4; c++)
          if (Math.abs(data[i * 4 + c] - was[i * 4 + c]) > 40) moved[i] = 1;
      }
      // The soles, and the shadow below them. (Higher up the belly breathes
      // and the tail's tip sways between the legs.)
      const line = Math.round(bottom - (bottom - top) * 0.03),
        share = (from: number, to: number) => {
          const band = moved.subarray(from * width, to * width);
          return band.reduce((n: number, m: number) => n + m, 0) / band.length;
        };
      return { feet: share(line, height), above: share(0, line) };
    }, first);
  let seen = await look(true);
  for (let t = 0; t < WATCHED; t += STEP) {
    await page.clock.runFor(STEP);
    seen = await look(false);
  }
  return seen;
}

for (const name of ["duel-win", "duel-loss"])
  test(`${name}: the champion stands on still feet and waves`, async ({
    page,
  }) => {
    await page.clock.install();
    await playOut(
      page,
      {
        ...end(name),
        seats: `s.players.find((p) => p.id === "me").character = "astrabun";`,
      },
      { ...PHONE, beforeEnd: pauseClock },
    );
    await page.clock.runFor(SETTLED);
    const { feet, above } = await changed(page);
    expect(above, "it waves").toBeGreaterThan(0.01);
    expect(feet, "its feet and shadow stay").toBeLessThan(0.002);
  });
