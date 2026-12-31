// The title screen as it moves, a frame at a time: every animation of the
// page is set to the frame's own moment, so a slow machine skips nothing.
//   LOOK=<folder> [SECONDS=6] [START=20] npx playwright test clip \
//     --config scripts/welcome-blender/look/playwright.config.ts --trace off
import { expect, test } from "@playwright/test";
import { openScreen } from "./screens";

const folder = process.env.LOOK ?? "test-results/welcome-look";
const FPS = 24;
const START_MS = Number(process.env.START ?? 20) * 1000;
const FRAMES = Number(process.env.SECONDS ?? 6) * FPS;
test.use({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});

test("clip", async ({ page }) => {
  await openScreen(page, "title");
  await expect(page.locator(".welcome-deck[data-whole]")).toBeVisible();
  await page.waitForTimeout(1500);
  for (let frame = 0; frame < FRAMES; frame++) {
    await page.evaluate(
      (at) => {
        for (const animation of document.getAnimations()) {
          animation.pause();
          animation.currentTime = at;
        }
      },
      START_MS + (frame * 1000) / FPS,
    );
    await page.screenshot({
      path: `${folder}/frame-${String(frame).padStart(3, "0")}.jpg`,
      type: "jpeg",
      quality: 92,
    });
  }
});
