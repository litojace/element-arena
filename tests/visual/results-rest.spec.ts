import { expect, test, type Page } from "@playwright/test";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  startPractice,
} from "./helpers";

/*
 * The court under the results' whole-screen sheet draws nothing (a phone ran
 * hot on a still screen, 25 Dec), and draws again for the rematch.
 */
/** WebGL draws in a second. */
const draws = (page: Page) =>
  page.evaluate(async () => {
    const w = window as any;
    const from = w.__glDraws;
    await new Promise((r) => setTimeout(r, 1000));
    return w.__glDraws - from;
  });
const push = (page: Page, over: object) =>
  page.evaluate((over) => {
    const w = window as any;
    delete w.__snap.practice;
    Object.assign(w.__snap, over);
    w.__push();
  }, over);

test("the court rests behind the results and wakes for the rematch", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    const w = window as any;
    w.__glDraws = 0;
    for (const gl of [WebGLRenderingContext, WebGL2RenderingContext])
      for (const name of ["drawArrays", "drawElements"] as const) {
        const draw = gl.prototype[name] as (...a: unknown[]) => void;
        (gl.prototype as any)[name] = function (...a: unknown[]) {
          w.__glDraws++;
          return draw.apply(this, a);
        };
      }
  });
  const errors = await openHub(page);
  await page.evaluate(() => (window as any).__room("practice"));
  await openPlayPanel(page);
  await startPractice(page);
  await pushUntilBattle(page);
  expect(await draws(page), "in the fight").toBeGreaterThan(0);

  await push(page, {
    phase: "finished",
    matchId: "rest",
    winner: "me",
    vsBot: true,
    scores: { me: 3, "target-ABC123": 0 },
  });
  await expect(page.locator(".action-overlay h2")).toBeVisible();
  // What it rests behind covers all of it, with nothing seen through.
  const cover = await page.evaluate(() => {
    const overlay = document.getElementById("arena-overlay")!,
      { x, y, width, height } = overlay.getBoundingClientRect(),
      c = document.createElement("canvas").getContext("2d")!;
    c.fillStyle = getComputedStyle(overlay).backgroundColor;
    c.fillRect(0, 0, 1, 1);
    return {
      box: [x, y, width, height],
      screen: [0, 0, innerWidth, innerHeight],
      alpha: c.getImageData(0, 0, 1, 1).data[3],
    };
  });
  expect(cover.box).toEqual(cover.screen);
  expect(cover.alpha).toBe(255);
  await expect
    .poll(() => draws(page), { timeout: 20_000, message: "resting" })
    .toBe(0);

  await push(page, { phase: "playing", winner: null });
  await expect
    .poll(() => draws(page), { timeout: 20_000, message: "awake again" })
    .toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
