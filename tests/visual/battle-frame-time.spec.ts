import { expect, test } from "@playwright/test";
import { FRAME_MS_MAX } from "../../apps/client/src/frame-time";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
  exposeBattleGame,
} from "./helpers";

/*
 * A battle's frames cover the time that really passed
 * (apps/client/src/frame-time.ts). Phaser's own delta reads 16.7 ms for the
 * 120 frames after its loop starts, the window gets focus or the page comes
 * back, however long a frame took: on a slow phone the first seconds of a
 * battle ran in slow motion, and on CI's renderer (a frame every second or
 * two) a fighter moved to a new spot took 13-15 frames to be drawn there,
 * past court-apron.spec.ts's 20 s.
 *
 * Here frames are held at least 180 ms apart from before the battle starts
 * (a page just opened is always inside those 120 frames), whatever the
 * machine. Fails with the scene on Phaser's delta again (checked 8 Dec, and
 * 22 Dec with your fighter eased to its spot as it was then).
 *
 * Your fighter is drawn from the input clock's steps (predicted-draw.ts), and
 * that clock is a timer: with a page that burns every frame, Chromium runs it
 * up to ten frames late. So a frame sends the steps that are overdue itself
 * (BattleInputClock.frame): here every frame is longer than a step, and none
 * may pass without one. The frames to the new spot count from the first step
 * after the snapshot.
 */
const SLOW_FRAME_MS = 180;
/** Frames measured, and the most to wait for a late step and its drawing. */
const FRAMES = 12;
const FRAMES_MOST = 60;

test("at five frames a second a fighter is drawn where it is, and the scene's clock keeps time", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 852, height: 393 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  try {
    const page = await context.newPage();
    await exposeBattleGame(page, "__frameGame");
    const errors = await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", {
        mode: "duel",
        phase: "playing",
        arena: "classic",
        pos: [800, 450, 1300, 300],
      }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await settle(page);
    // A slow phone from here on: no frame sooner than SLOW_FRAME_MS after
    // the one before.
    await page.evaluate((ms) => {
      const burn = () => {
        const t = performance.now();
        while (performance.now() - t < ms);
        requestAnimationFrame(burn);
      };
      requestAnimationFrame(burn);
    }, SLOW_FRAME_MS);
    const r = await page.evaluate(
      ({ longest, FRAMES, FRAMES_MOST }) =>
        new Promise<{
          frames: number;
          stepless: number;
          steppedAfter: number;
          drawnAfter: number;
          clock: number;
          real: number;
          counted: number;
          phaser: number;
          coolDown: number;
        }>((done) => {
          const w = window as any,
            game = w.__frameGame,
            scene = game.scene.getScene("arena");
          let n = 0,
            clock0 = 0,
            t0 = 0,
            last = 0,
            counted = 0,
            phaser = 0,
            drawnAfter = -1,
            movedAt = -1,
            steppedAt = -1,
            steps = 0,
            stepless = 0;
          const spot = { x: 1560, y: 860 };
          const tick = () => {
            n++;
            const now = performance.now();
            if (n > 4) counted += Math.min(now - last, longest);
            last = now;
            // (A few slow frames first: the scene's last frame is then one.)
            if (n === 4) {
              clock0 = scene.feelClock;
              t0 = now;
              // Across the court in one snapshot, as a test or a respawn does.
              const me = w.__snap.players.find((p: any) => p.id === "me");
              Object.assign(me, { ...spot, vx: 0, vy: 0 });
              w.__push();
              movedAt = game.loop.frame;
              const emit = w.__sock.emit;
              w.__sock.emit = function (event: string, ...rest: unknown[]) {
                if (event === "input") {
                  steps++;
                  if (steppedAt < 0) steppedAt = game.loop.frame;
                }
                return emit.call(this, event, ...rest);
              };
            }
            if (n > 4) {
              if (!steps) stepless++;
              steps = 0;
              phaser += game.loop.delta;
              const p = scene.positions.get("me");
              if (
                drawnAfter < 0 &&
                steppedAt >= 0 &&
                p &&
                Math.hypot(p.x - spot.x, p.y - spot.y) < 1
              )
                drawnAfter = game.loop.frame - steppedAt;
            }
            const frames = n - 4;
            if ((frames >= FRAMES && drawnAfter >= 0) || frames === FRAMES_MOST)
              return done({
                frames,
                stepless,
                steppedAfter: steppedAt - movedAt,
                drawnAfter,
                clock: scene.feelClock - clock0,
                real: now - t0,
                counted,
                phaser,
                coolDown: game.loop._coolDown,
              });
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
      { longest: FRAME_MS_MAX, FRAMES, FRAMES_MOST },
    );
    const all = JSON.stringify(r);
    console.log("FRAME_TIME", all);
    // The premise: a dozen (or more) slow frames, inside Phaser's cool down, in which
    // its own delta counted a fraction of the time that passed.
    expect(r.real / r.frames, all).toBeGreaterThan(SLOW_FRAME_MS);
    expect(r.coolDown, all).toBeGreaterThan(0);
    expect(r.phaser, all).toBeLessThan(r.real * 0.5);
    // Every one of them sent a step (33 ms each), however late the timers ran.
    expect(r.stepless, all).toBe(0);
    // Drawn at its new spot within a frame or two of the step there (it took
    // 13-15 frames on Phaser's delta, however long each frame was).
    expect(r.drawnAfter, all).toBeGreaterThanOrEqual(0);
    expect(r.drawnAfter, all).toBeLessThanOrEqual(3);
    // The rigs' and pets' animation clock kept time. A frame counts up to
    // FRAME_MS_MAX, 250 ms: on CI's renderer one of these can be longer, and
    // main's full runs of 22 Dec failed here on time the clock rightly skips.
    expect(r.clock, all).toBeGreaterThan(r.counted * 0.85);
    expect(r.clock, all).toBeLessThan(r.counted * 1.15);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
