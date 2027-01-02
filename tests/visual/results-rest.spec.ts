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
/** The match's next snapshot; what the court drew before the browser paints
 *  (this frame's callback comes after the court's own). */
const push = (page: Page, over: object) =>
  page.evaluate(async (over) => {
    const w = window as any,
      from = w.__glDraws;
    delete w.__snap.practice;
    Object.assign(w.__snap, over);
    w.__push();
    await new Promise(requestAnimationFrame);
    return w.__glDraws - from;
  }, over);

/** A won bot match's results, up long enough for the court to rest. */
async function restedResults(page: Page) {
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
  await expect(page.locator(".rx-head h2")).toBeVisible();
  await expect
    .poll(() => draws(page), { timeout: 20_000, message: "resting" })
    .toBe(0);
  return errors;
}

test("the court rests behind the results and wakes for the rematch", async ({
  page,
}) => {
  const errors = await restedResults(page);
  // What it rests behind covers all of it, with nothing seen through.
  const cover = await page.evaluate(() => {
    const results = document.querySelector("#arena-overlay .rx")!,
      { x, y, width, height } = results.getBoundingClientRect(),
      c = document.createElement("canvas").getContext("2d")!;
    c.fillStyle = getComputedStyle(results).backgroundColor;
    c.fillRect(0, 0, 1, 1);
    return {
      box: [x, y, width, height],
      screen: [0, 0, innerWidth, innerHeight],
      alpha: c.getImageData(0, 0, 1, 1).data[3],
    };
  });
  expect(cover.box).toEqual(cover.screen);
  expect(cover.alpha).toBe(255);

  const first = await push(page, { phase: "playing", winner: null });
  expect(first, "a fresh court before the results are gone").toBeGreaterThan(0);
  await expect
    .poll(() => draws(page), { timeout: 20_000, message: "awake again" })
    .toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test("a rematch with another fighter loads after the court rested", async ({
  page,
}) => {
  const errors = await restedResults(page);
  // Change fighter is the rematch: its first snapshot is the next briefing.
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.players.find((p: any) => p.id === "me").character = "mossloth";
  });
  await push(page, { phase: "briefing", winner: null, instructionsReady: [] });
  await expect
    .poll(
      async () => {
        await push(page, {});
        return page
          .locator("#instructions-ready")
          .getAttribute("data-ready-state");
      },
      { timeout: 30_000, message: "loaded" },
    )
    .toBe("ready");
  expect(errors).toEqual([]);
});
