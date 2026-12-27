import { expect, test, type Page } from "@playwright/test";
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
  const waiting = await whitest(page, "wait");
  expect(await whitest(page, "bite")).toBeGreaterThan(waiting + 300);
});

/**
 * The most pure white pixels in the Plaza's picture over the first frames of
 * `phase`; "bite" makes the fish bite. Counted in frames from the bite itself,
 * in one step: the sign stands for the bite's window (PLAZA_FISHING.windowMs),
 * and a slow runner that asked for the phase first came to look when it was
 * gone (0 white pixels on CI, 27 Dec).
 */
const whitest = (page: Page, phase: "wait" | "bite") =>
  page.evaluate(async (phase) => {
    const w = window as any;
    const cv = [...document.querySelectorAll("canvas")].sort(
      (a, b) => b.width * b.height - a.width * a.height,
    )[0];
    if (phase === "bite") w.__plazaBiteNow();
    let most = 0;
    for (let frames = 0; frames < 8;) {
      await new Promise(requestAnimationFrame);
      if (w.__plaza.fishingMode.phase !== phase) continue;
      frames++;
      const d = cv
        .getContext("2d")!
        .getImageData(0, 0, cv.width, cv.height).data;
      let n = 0;
      for (let i = 0; i < d.length; i += 4)
        if (d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250) n++;
      most = Math.max(most, n);
    }
    return most;
  }, phase);
