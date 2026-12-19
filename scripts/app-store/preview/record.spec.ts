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
import { FPS, film, freezeClock, step } from "./film";
import { steerCamera } from "./battles";
import { FILM_CSS, SHOTS } from "./shots";
import { drawnSpots, motionReport, type Track } from "./measure";
import { calloutFrame, type FrameCallouts } from "./clearance";
import { overlayBoxes } from "./callout-room";
import { mkdirSync, writeFileSync } from "node:fs";

const devices = process.env.DEVICES?.split(",");
const MEASURE = process.env.MEASURE;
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
        // The clock stops before the warm-up, so every snapshot, the warm-up's
        // included, arrives exactly 1/FPS apart on the clock the film steps.
        // The client's interpolation measures arrivals over ~4 s: a warm-up
        // on the running clock (irregular arrivals, then a gap) left it
        // chasing at 0.8–1.6x speed into the shot, and the fighters judder.
        await freezeClock(page);
        // Warm-up in game time (art, the court, the bots closing in): not filmed.
        const warm = shot.warm ?? 0;
        for (let f = -warm; f < 0; f++) {
          await shot.beforeFrame?.(page, f);
          await step(page);
        }
        // Art finishes loading in real time; the game's time stands still.
        await page.waitForTimeout(1500);
        await assertNoFontFallback(page, `${device.name} ${shot.name}`);
        await shot.beforeFilm?.(page, device);
        const frames = Number(process.env.FRAMES) || shot.seconds * FPS;
        // MEASURE=1: also where every fighter is drawn, each frame
        // (measure.ts); MEASURE=only skips the film itself.
        const track: Track = [];
        const callouts: FrameCallouts[] = [];
        const overlays = overlayBoxes(device.name, shot.name);
        const n = await film(
          page,
          MEASURE === "only"
            ? null
            : `${OUT}/raw/${device.name}/${shot.name}.mp4`,
          frames,
          async (p, f) => shot.beforeFrame?.(p, f),
          async (p) => {
            // Every frame: each ultimate's name against the HUD's words
            // (clearance.ts); MEASURE also tracks where fighters are drawn.
            callouts.push(await calloutFrame(p, callouts.length, overlays));
            if (MEASURE) track.push((await drawnSpots(p)) ?? {});
          },
        );
        mkdirSync(`${OUT}/callouts`, { recursive: true });
        writeFileSync(
          `${OUT}/callouts/${device.name}-${shot.name}.json`,
          JSON.stringify(callouts),
        );
        const clashes = callouts.flatMap((c, f) =>
          c.clashes.map((x) => `frame ${f}: ${x.callout} on ${x.with}`),
        );
        console.log(
          `${device.name} ${shot.name} callouts: ${
            callouts.filter((c) => c.callouts.length).length
          } frames with a callout, ${clashes.length} clashes`,
        );
        for (const line of clashes.slice(0, 40)) console.log(`  ${line}`);
        if (MEASURE) {
          mkdirSync(`${OUT}/motion`, { recursive: true });
          const report = motionReport(track);
          writeFileSync(
            `${OUT}/motion/${device.name}-${shot.name}.json`,
            JSON.stringify({ report, track }),
          );
          console.log(
            `${device.name} ${shot.name} motion: ${JSON.stringify(report)}`,
          );
        }
        console.log(`${device.name} ${shot.name}: ${n} frames`);
      } finally {
        await context.close();
      }
    });
