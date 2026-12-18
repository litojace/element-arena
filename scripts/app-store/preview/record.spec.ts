/**
 * Films the App Store app previews' shots (README.md here): each shot of
 * shots.ts on each device of devices.ts, frame by frame, to
 * app-preview/raw/<device>/<shot>.mp4, and a PNG of every second for the
 * contact sheet.
 *
 *   PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
 *     npx playwright test --config scripts/app-store/preview/playwright.config.ts \
 *     record.spec.ts --trace off
 *
 * DEVICES=iphone,ipad and SHOTS=duel,raid pick some; FRAMES=<n> films only
 * the first n frames of each (a quick look).
 */
import { test } from "@playwright/test";
import { assertNoFontFallback } from "../../../tests/visual/font-fallback";
import { IPAD_AGENT, INSET, middayZone, player } from "../scenes";
import { OUT, PREVIEW_DEVICES } from "./devices";
import { FPS, film, freezeClock } from "./film";
import { steerCamera } from "./battles";
import { FILM_CSS, SHOTS } from "./shots";

const devices = process.env.DEVICES?.split(",");
const only = process.env.SHOTS?.split(",");

for (const device of PREVIEW_DEVICES.filter(
  (d) => !devices || devices.includes(d.name),
))
  for (const shot of SHOTS.filter((s) => !only || only.includes(s.name)))
    test(`${device.name} ${shot.name}`, async ({ browser }) => {
      test.setTimeout(3_600_000);
      Object.assign(INSET, device.inset);
      const context = await browser.newContext({
        viewport: device.viewport,
        deviceScaleFactor: device.scale,
        isMobile: !device.ipad,
        hasTouch: true,
        ...(device.ipad ? { userAgent: IPAD_AGENT } : {}),
        timezoneId: middayZone(),
      });
      try {
        const page = await context.newPage();
        page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
        if (device.ipad)
          await page.addInitScript(() =>
            Object.defineProperty(Navigator.prototype, "maxTouchPoints", {
              get: () => 5,
            }),
          );
        await player(page);
        await steerCamera(page);
        await page.clock.install();
        await shot.stage(page, device);
        await page.evaluate((inset) => {
          for (const [k, v] of Object.entries(inset))
            document.documentElement.style.setProperty(`--safe-${k}`, `${v}px`);
        }, device.inset);
        await page.addStyleTag({ content: FILM_CSS });
        // Warm-up in game time (art, the court, the bots closing in): not filmed.
        const warm = shot.warm ?? 0;
        for (let f = -warm; f < 0; f++) {
          await shot.beforeFrame?.(page, f);
          await page.clock.runFor(1000 / FPS);
        }
        await page.waitForTimeout(1500);
        await assertNoFontFallback(page, `${device.name} ${shot.name}`);
        await shot.beforeFilm?.(page);
        await freezeClock(page);
        const frames = Number(process.env.FRAMES) || shot.seconds * FPS;
        const n = await film(
          page,
          `${OUT}/raw/${device.name}/${shot.name}.mp4`,
          frames,
          async (p, f) => shot.beforeFrame?.(p, f),
        );
        console.log(`${device.name} ${shot.name}: ${n} frames`);
      } finally {
        await context.close();
      }
    });
