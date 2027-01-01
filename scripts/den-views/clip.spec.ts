// Six seconds of a den's motion, frame by frame on the game's own loops, so
// a slow machine still gives a smooth clip:
//
//   CLIP=<folder> DENS=locker PARTY=4 npx playwright test \
//     --config scripts/den-views/playwright.config.ts clip --trace off
//   ffmpeg -framerate 15 -i <folder>/locker/f%03d.jpg -pix_fmt yuv420p out.mp4
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import type { DenId } from "../../packages/shared/src/lobby-dens";
import {
  openLobbyAt,
  partyOf,
  showDenNow,
  standsStill,
} from "../../tests/visual/den-stage";

const FPS = 15,
  SECONDS = 6;
const out = process.env.CLIP;

test.describe("a den's motion", () => {
  test.skip(!out, "CLIP=<folder> records it");
  for (const den of (process.env.DENS ?? "club").split(",") as DenId[])
    test(`${den}, ${SECONDS} s`, async ({ browser }) => {
      mkdirSync(`${out}/${den}`, { recursive: true });
      const { context, page } = await openLobbyAt(
        browser,
        { width: 1280, height: 720, touch: false },
        den,
      );
      await partyOf(page, Number(process.env.PARTY ?? 1), den);
      await showDenNow(page, den);
      await standsStill(page);
      const loops = await page.evaluateHandle(() =>
        document.getAnimations().map((loop) => {
          loop.pause();
          return { loop, from: Number(loop.currentTime ?? 0) };
        }),
      );
      for (let i = 0; i < FPS * SECONDS; i++) {
        await loops.evaluate(
          (all, later) => {
            for (const { loop, from } of all) loop.currentTime = from + later;
          },
          (i * 1000) / FPS,
        );
        await page.screenshot({
          path: `${out}/${den}/f${String(i).padStart(3, "0")}.jpg`,
          type: "jpeg",
          quality: 90,
        });
      }
      await context.close();
    });
});
