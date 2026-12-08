import { expect, test, type Page } from "@playwright/test";
import { openPlaza } from "./helpers";

/*
 * The Plaza's rubber band (owner, 8 Dec: "thỉnh thoảng bị giật lại"), in the
 * real scene against the real PlazaWorld over a delayed link:
 *
 * - Walking off after standing more than three seconds drew you back a
 *   network trip's worth of walking, then on again: the stop you stood on
 *   was forgotten, and the snapshots still on their way were compared with
 *   where you were now, already walking (plaza-predict.ts). At 120 ms each
 *   way a walk began at half speed, fell to a fifth, then ran at twice.
 * - After the scene slept behind Settings or the Shop, the clock your sticks
 *   are stamped on stood that long behind: the server played the next walk
 *   up to 0.4 s early, its copy of you ran ahead and drew you on, and when
 *   you let go you were drawn back to where it had stopped
 *   (plaza-step-clock.ts).
 * - A hidden page runs no frames, so the stop never went out: the server
 *   walked you on for as long as the tab was away.
 *
 * Each test fails with its fix taken out (checked 8 Dec).
 */
test.use({ viewport: { width: 844, height: 390 }, hasTouch: true });

/** `ms` each way between the scene and the in-page server. */
async function addLatency(page: Page, ms: number) {
  await page.evaluate((ms) => {
    const w = window as any;
    const emit = w.__emit;
    w.__emit = (ev: string, data: any) => setTimeout(() => emit(ev, data), ms);
    const sock = w.__sock;
    const fire = sock.fire.bind(sock);
    sock.fire = (ev: string, data: any) => {
      const d = structuredClone(data);
      setTimeout(() => fire(ev, d), ms);
    };
  }, ms);
}

/** Open grass: the pitch, with no bots and the ball out of the way. */
const SPOT = { x: 2080, y: 800 };
async function standOnOpenGround(page: Page) {
  await page.evaluate((spot) => {
    const w = window as any;
    const c = [...w.__plazaWorld.copies.values()][0];
    c.bots.splice(0);
    Object.assign(c.ball, { x: 2500, y: 1100, vx: 0, vy: 0, vz: 0, lock: 0 });
    w.__plazaPosition(spot.x, spot.y);
    Object.assign(w.__plaza.P, spot);
  }, SPOT);
}

type Walk = {
  /** How far you walked right while the key was down (px). */
  walked: number;
  /**
   * Your slowest and fastest pace while walking, over any stretch of frames
   * 150 ms or longer, as a share of the walking speed: 1 is a steady walk.
   * A pull back shows as a slow stretch, the pull on again as a fast one.
   */
  slowest: number;
  fastest: number;
  /** How far you moved after you had stopped (px): the pull back at rest. */
  after: number;
  /** How far the browser and the server have you apart at the end (px). */
  apart: number;
  frames: number;
};
/** Hold D for `ms`, let go, and watch your x every frame. */
function walkRight(page: Page, ms: number) {
  return page.evaluate(
    (ms) =>
      new Promise<Walk>((done) => {
        const w = window as any;
        const P = w.__plaza.P,
          layer = document.querySelector(".plaza-layer")!;
        const key = (type: string) =>
          layer.dispatchEvent(
            new KeyboardEvent(type, { key: "d", bubbles: true }),
          );
        const SPEED = 240;
        const x0 = P.x;
        /** Frames while walking, from the first that moved you. */
        const path: { t: number; x: number }[] = [];
        let down = true,
          upAt = 0,
          stoppedAt: { t: number; x: number } | null = null,
          frames = 0,
          walked = 0;
        const t0 = performance.now();
        key("keydown");
        const tick = () => {
          const t = performance.now();
          frames++;
          if (down) {
            if (path.length || P.x - x0 > 1) path.push({ t, x: P.x });
            if (t - t0 >= ms) {
              down = false;
              upAt = t;
              walked = P.x - x0;
              key("keyup");
            }
          } else if (!stoppedAt && t - upAt > 400)
            // Stopped (the stop goes out within a frame or two of letting go).
            stoppedAt = { t, x: P.x };
          if (!down && t - upAt > 1800) {
            let slowest = Infinity,
              fastest = 0;
            for (let i = 0; i < path.length; i++)
              for (let j = i + 1; j < path.length; j++) {
                const dt = path[j].t - path[i].t;
                if (dt < 150) continue;
                const pace = ((path[j].x - path[i].x) / dt) * (1000 / SPEED);
                slowest = Math.min(slowest, pace);
                fastest = Math.max(fastest, pace);
                break;
              }
            const b = w.__plazaWorld.bodyOf("local");
            return done({
              walked,
              slowest: Math.round(slowest * 100) / 100,
              fastest: Math.round(fastest * 100) / 100,
              after: Math.abs(P.x - stoppedAt!.x),
              apart: Math.hypot(b.x - P.x, b.y - P.y),
              frames,
            });
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );
}
/** A steady walk that ends where the server ends it. */
function steady(w: Walk, all: string) {
  expect(w.walked, all).toBeGreaterThan(120);
  expect(w.slowest, all).toBeGreaterThan(0.8);
  expect(w.fastest, all).toBeLessThan(1.2);
  expect(w.after, all).toBeLessThan(4);
  expect(w.apart, all).toBeLessThan(4);
}

test("walking off after standing a while is a steady walk", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const errors = await openPlaza(page);
  // A phone's mobile data: 120 ms each way.
  await addLatency(page, 120);
  await standOnOpenGround(page);
  // The first walk only gives the server a stop to answer with.
  await walkRight(page, 300);
  const walks: Walk[] = [];
  for (let i = 0; i < 3; i++) {
    await standOnOpenGround(page);
    // Longer than the browser used to remember the stop you stand on (3 s).
    await page.waitForTimeout(3600);
    walks.push(await walkRight(page, 900));
  }
  const all = JSON.stringify(walks);
  // Before: slowest 0.2-0.5 of the walking speed, fastest 1.5-1.9.
  for (const w of walks) steady(w, all);
  expect(errors).toEqual([]);
});

test("a walk after the Plaza slept behind Settings is a steady walk", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = await openPlaza(page);
  // Good Wi-Fi: the nearer the server, the further ahead its early copy ran.
  await addLatency(page, 20);
  await standOnOpenGround(page);
  const layer = page.locator(".plaza-layer");
  // A walk first, so the server has learned the connection.
  await walkRight(page, 400);
  await standOnOpenGround(page);
  await page.evaluate(() => document.getElementById("home-settings")!.click());
  await expect(page.locator("dialog[open]")).toHaveCount(1);
  await expect(layer).toHaveAttribute("data-frozen", "true", {
    timeout: 15_000,
  });
  // Asleep for a while: the step clock used to lose this time.
  await page.waitForTimeout(2500);
  await page.click("#close-dialog");
  await expect(layer).toHaveAttribute("data-frozen", "false");
  await layer.focus();
  const w = await walkRight(page, 900);
  // Before: drawn on at up to twice the walking speed as the server's early
  // copy ran ahead, and back by 60-90 px when you let go.
  steady(w, JSON.stringify(w));
  expect(errors).toEqual([]);
});

test("leaving the tab stops your walker on the server", async ({ page }) => {
  test.setTimeout(60_000);
  // Frames can be held, as a hidden page holds them: the scene's own next
  // frame, already asked for when the page goes, must not run either.
  await page.addInitScript(() => {
    const w = window as any;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) =>
      raf((t) => {
        if (!w.__noFrames) cb(t);
      });
  });
  const errors = await openPlaza(page);
  await standOnOpenGround(page);
  await page.locator(".plaza-layer").dispatchEvent("keydown", { key: "d" });
  const moving = () =>
    page.evaluate(() => {
      const v = (window as any).__plazaWorld.visitors.get("local");
      return Math.hypot(v.dir.x, v.dir.y);
    });
  await expect.poll(moving).toBeGreaterThan(0.9);
  await page.evaluate(() => {
    (window as any).__noFrames = true;
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    });
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  // Only the stop sent with the event itself can reach the server now.
  // Before: it walked you on with the last stick, into the wall.
  await expect.poll(moving, { timeout: 5000 }).toBe(0);
  const at = () =>
    page.evaluate(() => (window as any).__plazaWorld.bodyOf("local").x);
  const x1 = await at();
  await page.waitForTimeout(600);
  expect(await at()).toBeCloseTo(x1, 0);
  expect(errors).toEqual([]);
});
