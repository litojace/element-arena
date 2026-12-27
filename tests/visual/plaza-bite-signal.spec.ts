import { expect, test } from "@playwright/test";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";
import { openPlaza } from "./helpers";

// The bite's "!" is the one thing a waiting player watches for, for about a
// second. The night's tint once lay over it, dim and purple.
test("the bite's sign is as white by night as by day", async ({ page }) => {
  await openPlaza(page);
  const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
  await page.evaluate(
    ({ x, y }) => {
      const w = window as any;
      w.__plazaBiteAfter = 600_000;
      w.__plazaBiteHold = true;
      w.__plazaPosition(x, y);
      w.__plaza.setTod(0.02);
    },
    { x: spot.x, y: spot.y },
  );
  await page.locator("#pz-interact").click();
  await page.locator("#pz-fish-act").click({ force: true });
  await expect
    .poll(() => page.evaluate(() => (window as any).__plaza.fishingMode.phase))
    .toBe("wait");
  // Every frame is read, from before the bite on: a slow runner draws a
  // frame a second, so the sign can be up for one frame, and a look begun
  // after the bite can miss it.
  const { waiting, biting } = await page.evaluate(async (FRAMES) => {
    const w = window as any,
      cv = document.getElementById("pz-cv") as HTMLCanvasElement,
      /** Pure white pixels in the Plaza's picture, a frame on. */
      white = async () => {
        await new Promise(requestAnimationFrame);
        const d = cv
          .getContext("2d")!
          .getImageData(0, 0, cv.width, cv.height).data;
        let n = 0;
        for (let i = 0; i < d.length; i += 4)
          if (d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250) n++;
        return n;
      };
    let waiting = 0,
      biting = 0;
    for (let i = 0; i < FRAMES; i++) waiting = Math.max(waiting, await white());
    w.__plazaBiteNow();
    for (let seen = 0; seen < FRAMES;) {
      biting = Math.max(biting, await white());
      if (w.__plaza.fishingMode.phase === "bite") seen++;
    }
    return { waiting, biting };
  }, 3);
  expect(biting).toBeGreaterThan(waiting + 300);
});
