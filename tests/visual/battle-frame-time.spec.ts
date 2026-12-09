import { expect, test } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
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
 * machine. Fails with the scene on Phaser's delta again (checked 8 Dec).
 */
const SLOW_FRAME_MS = 180;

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
    await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
      const response = await route.fetch(),
        body = await response.text();
      const marker =
        "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);";
      expect(body).toContain(marker);
      await route.fulfill({
        response,
        body: body.replace(marker, "window.__frameGame=gameInstance;" + marker),
      });
    });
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
      () =>
        new Promise<{
          frames: number;
          drawnAfter: number;
          clock: number;
          real: number;
          phaser: number;
          coolDown: number;
        }>((done) => {
          const w = window as any,
            game = w.__frameGame,
            scene = game.scene.getScene("arena");
          let n = 0,
            clock0 = 0,
            t0 = 0,
            phaser = 0,
            drawnAfter = -1,
            movedAt = -1;
          const spot = { x: 1560, y: 860 };
          const tick = () => {
            n++;
            // (A few slow frames first: the scene's last frame is then one.)
            if (n === 4) {
              clock0 = scene.feelClock;
              t0 = performance.now();
              // Across the court in one snapshot, as a test or a respawn does.
              const me = w.__snap.players.find((p: any) => p.id === "me");
              Object.assign(me, { ...spot, vx: 0, vy: 0 });
              w.__push();
              movedAt = game.loop.frame;
            }
            if (n > 4) {
              phaser += game.loop.delta;
              const p = scene.positions.get("me");
              if (
                drawnAfter < 0 &&
                p &&
                Math.hypot(p.x - spot.x, p.y - spot.y) < 1
              )
                drawnAfter = game.loop.frame - movedAt;
            }
            if (n === 16)
              return done({
                frames: 12,
                drawnAfter,
                clock: scene.feelClock - clock0,
                real: performance.now() - t0,
                phaser,
                coolDown: game.loop._coolDown,
              });
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );
    const all = JSON.stringify(r);
    console.log("FRAME_TIME", all);
    // The premise: twelve slow frames, inside Phaser's cool down, in which
    // its own delta counted a fraction of the time that passed.
    expect(r.real / r.frames, all).toBeGreaterThan(SLOW_FRAME_MS);
    expect(r.coolDown, all).toBeGreaterThan(0);
    expect(r.phaser, all).toBeLessThan(r.real * 0.5);
    // Drawn at its new spot within a frame or two of the snapshot (it took
    // 13-15 frames on Phaser's delta, however long each frame was).
    expect(r.drawnAfter, all).toBeGreaterThanOrEqual(0);
    expect(r.drawnAfter, all).toBeLessThanOrEqual(3);
    // The rigs' and pets' animation clock kept time (each frame counts up
    // to FRAME_MS_MAX, 250 ms, so these frames count whole).
    expect(r.clock, all).toBeGreaterThan(r.real * 0.85);
    expect(r.clock, all).toBeLessThan(r.real * 1.15);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
