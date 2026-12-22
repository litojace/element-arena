import { expect, test } from "@playwright/test";
import {
  openHub,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
  settle,
  startPractice,
} from "./helpers";
import { shopServer } from "./shop-server";

/**
 * A 120 Hz screen, faked: every animation frame is called on an 8.33 ms
 * grid, stamped with its refresh time, as a 120 Hz browser does
 * (`__rafCalls` counts them).
 */
function fake120Hz() {
  const w = window as any;
  const refresh = 1000 / 120;
  let id = 0;
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  w.__rafCalls = 0;
  w.requestAnimationFrame = (cb: FrameRequestCallback) => {
    const handle = ++id;
    const now = performance.now();
    const at = Math.ceil((now + 0.5) / refresh) * refresh;
    timers.set(
      handle,
      setTimeout(() => {
        timers.delete(handle);
        w.__rafCalls++;
        cb(at);
      }, at - now),
    );
    return handle;
  };
  w.cancelAnimationFrame = (handle: number) => {
    clearTimeout(timers.get(handle));
    timers.delete(handle);
  };
}

// A 120 Hz phone: the battle draws about 60 frames a second (frame-cap.ts).
// The browser here refreshes at 60 Hz, so a 120 Hz screen is faked: every
// animation frame is called on an 8.33 ms grid, stamped with its refresh
// time, as a 120 Hz browser does. Frames drawn are counted as the battle
// canvas's WebGL clears (Phaser clears once per frame it draws).
test("a 120 Hz screen draws the battle at about 60 frames a second", async ({
  browser,
}) => {
  // A small screen at 1×, so this machine's software renderer could draw
  // faster than 60 if it were let.
  const context = await browser.newContext({
    viewport: { width: 640, height: 360 },
    deviceScaleFactor: 1,
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(fake120Hz);
    await page.addInitScript(() => {
      const w = window as any;
      w.__clears = 0;
      for (const proto of [
        WebGLRenderingContext.prototype,
        WebGL2RenderingContext.prototype,
      ]) {
        const clear = proto.clear;
        proto.clear = function (this: WebGLRenderingContext, mask: number) {
          if ((this.canvas as HTMLCanvasElement).parentElement?.id === "game")
            w.__clears++;
          return clear.call(this, mask);
        };
      }
    });
    const errors = await openHub(page);
    await page.evaluate(() => (window as any).__room("practice"));
    await openPlayPanel(page);
    await startPractice(page);
    await pushUntilBattle(page);
    // Let the cap learn the screen, then count three seconds.
    await page.waitForTimeout(1500);
    const count = () =>
      page.evaluate(() => ({
        raf: (window as any).__rafCalls as number,
        drawn: (window as any).__clears as number,
        at: performance.now(),
      }));
    const a = await count();
    await page.waitForTimeout(3000);
    const b = await count();
    const seconds = (b.at - a.at) / 1000;
    const raf = (b.raf - a.raf) / seconds,
      drawn = (b.drawn - a.drawn) / seconds;
    console.log(
      `fake 120 Hz: ${raf.toFixed(1)} animation frames/s, ${drawn.toFixed(1)} battle frames drawn/s`,
    );
    // The page really ran at 120 Hz (this machine's timers allowing)...
    expect(raf).toBeGreaterThan(95);
    // ...and drew about half of those frames, never more than ~60.
    expect(drawn).toBeGreaterThan(30);
    expect(drawn).toBeLessThan(64);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The Lobby's pet beside its fighter is held the same way (pets/
// lobby-pet-rig.ts; the Mythic-lag session's note on #320, 15 Dec: on the
// owner's 164 Hz screen it drew every refresh). Its frames drawn are
// counted as its canvas's clears (it clears once per frame it draws).
test("a 120 Hz screen draws the Lobby's pet at about 60 frames a second", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 1,
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(fake120Hz);
    await page.addInitScript(() => {
      const w = window as any;
      w.__petDraws = 0;
      const clear = CanvasRenderingContext2D.prototype.clearRect;
      CanvasRenderingContext2D.prototype.clearRect = function (
        this: CanvasRenderingContext2D,
        ...a: [number, number, number, number]
      ) {
        if ((this.canvas as HTMLCanvasElement).classList?.contains("lobby-pet"))
          w.__petDraws++;
        return clear.apply(this, a);
      };
      // Moving part by part, as on High (Low shows it still).
      try {
        localStorage.setItem("ea-graphics", "high");
      } catch {
        /* No storage. */
      }
    });
    await shopServer(page, {
      pets: {
        pets: {
          shellkin: { adopted: true, trialUsed: true, powerUntil: null },
        },
        skins: ["pet-shellkin-nebula"],
        active: "shellkin",
        wearing: { shellkin: "pet-shellkin-nebula" },
      },
    });
    const errors = await openLobby(page);
    await expect(page.locator("#lobby-fighter > .lobby-pet")).toHaveClass(
      /is-rigged/,
      { timeout: 20_000 },
    );
    await settle(page);
    await page.waitForTimeout(1000);
    const count = () =>
      page.evaluate(() => ({
        raf: (window as any).__rafCalls as number,
        drawn: (window as any).__petDraws as number,
        at: performance.now(),
      }));
    const a = await count();
    await page.waitForTimeout(3000);
    const b = await count();
    const seconds = (b.at - a.at) / 1000;
    const drawn = (b.drawn - a.drawn) / seconds;
    console.log(
      `fake 120 Hz: ${((b.raf - a.raf) / seconds).toFixed(1)} animation frames/s (all callers), the pet drawn ${drawn.toFixed(1)}/s`,
    );
    // It moves...
    expect(drawn).toBeGreaterThan(5);
    // ...but never more than about 60 a second. (Where this machine can
    // draw faster, as in a cloud container, it drew 80 a second before its
    // loop was held; a slow CI runner draws the whole Lobby slower than 60
    // and cannot tell, so the bound is what it checks.)
    expect(drawn).toBeLessThan(64);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
