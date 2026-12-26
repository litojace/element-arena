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
  const phase = () =>
      page.evaluate(() => (window as any).__plaza.fishingMode.phase),
    /** The most pure white pixels in the Plaza's picture over 0.6 s. */
    white = () =>
      page.evaluate(async () => {
        const cv = [...document.querySelectorAll("canvas")].sort(
          (a, b) => b.width * b.height - a.width * a.height,
        )[0];
        let most = 0;
        const until = performance.now() + 600;
        while (performance.now() < until) {
          await new Promise(requestAnimationFrame);
          const d = cv
            .getContext("2d")!
            .getImageData(0, 0, cv.width, cv.height).data;
          let n = 0;
          for (let i = 0; i < d.length; i += 4)
            if (d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250) n++;
          most = Math.max(most, n);
        }
        return most;
      });
  await page.locator("#pz-interact").click();
  await page.locator("#pz-fish-act").click({ force: true });
  await expect.poll(phase, { intervals: [50] }).toBe("wait");
  const waiting = await white();
  await page.evaluate(() => (window as any).__plazaBiteNow());
  await expect.poll(phase, { intervals: [20] }).toBe("bite");
  expect(await white()).toBeGreaterThan(waiting + 300);
});
