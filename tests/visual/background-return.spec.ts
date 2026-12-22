import { expect, test, type Page } from "@playwright/test";
import { openHub, openPlayPanel, createRoom, pushUntilBattle } from "./helpers";

/**
 * Back from the background (an iPhone's app switcher or Home): the page is
 * hidden, iOS stops it, then shows it again (owner, 10 Dec: the game all but
 * froze after that on TestFlight). The connection closes when hidden
 * (background-exit.ts) and reopens on return, with the room's resume.
 */

/** A socket that really closes and reopens, and a server answering `resume`. */
async function liveSocket(page: Page, resume: "ok" | "gone") {
  await page.evaluate((resume) => {
    const w = window as any;
    const s = w.__sock;
    s.disconnect = () => {
      s.connected = false;
      s.active = false;
      setTimeout(() => s.fire("disconnect", "io client disconnect"), 0);
      return s;
    };
    s.connect = () => {
      s.active = true;
      setTimeout(() => {
        s.connected = true;
        s.fire("connect");
      }, 50);
      return s;
    };
    const timeout = s.timeout;
    s.timeout = () => ({
      emit(event: string, data: unknown, cb: any) {
        if (event !== "resume") return timeout.call(s).emit(event, data, cb);
        w.__resumes = (w.__resumes ?? 0) + 1;
        setTimeout(
          () =>
            cb(
              null,
              resume === "ok"
                ? { ok: true, id: "me", token: "t", code: w.__snap.code }
                : { ok: false, error: "Room not found" },
            ),
          30,
        );
      },
    });
  }, resume);
}

/** Hidden, stopped by the system for a while, then shown again. */
async function awayAndBack(page: Page, ms: number) {
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    });
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("blur"));
  });
  await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
  await new Promise((done) => setTimeout(done, ms));
  await cdp.send("Page.setWebLifecycleState", { state: "active" });
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => false,
    });
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("focus"));
    window.dispatchEvent(new PageTransitionEvent("pageshow"));
  });
}

async function openDuel(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__inputs = 0;
    w.__emit = (event: string) => {
      if (event === "input") w.__inputs++;
    };
  });
  const errors = await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await expect
    .poll(() => page.evaluate(() => (window as any).__inputs))
    .toBeGreaterThan(2);
  return errors;
}

for (const size of [{ width: 844, height: 390 }])
  test.describe(`${size.width}x${size.height}`, () => {
    test("a duel goes on after the app was away", async ({ browser }) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({
        viewport: size,
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage();
        const errors = await openDuel(page);
        await liveSocket(page, "ok");
        await awayAndBack(page, 6000);
        // The server goes on sending the match.
        await page.evaluate(() => {
          const w = window as any;
          w.__pusher = setInterval(() => w.__push(), 33);
        });
        const r = await page.evaluate(async () => {
          const w = window as any;
          let frames = 0;
          const from = w.__inputs,
            t0 = performance.now();
          await new Promise<void>((done) => {
            const tick = () => {
              frames++;
              if (performance.now() - t0 < 3000) requestAnimationFrame(tick);
              else done();
            };
            requestAnimationFrame(tick);
          });
          clearInterval(w.__pusher);
          return { frames, inputs: w.__inputs - from, resumes: w.__resumes };
        });
        expect(r.resumes, "the room is resumed once").toBe(1);
        // Drawn and played on: 30 inputs a second, frames on a slow runner.
        expect(r.inputs).toBeGreaterThan(30);
        expect(r.frames).toBeGreaterThan(20);
        await expect(page.locator("body")).toHaveClass(/battle-active/);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

    test("a duel gone while the app was away closes without errors", async ({
      browser,
    }) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({
        viewport: size,
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage();
        const errors = await openDuel(page);
        await liveSocket(page, "gone");
        await awayAndBack(page, 3000);
        await expect(page.locator("body")).not.toHaveClass(/battle-active/, {
          timeout: 15_000,
        });
        // Away and back once more over the menu: nothing left of the
        // battle (Phaser's own audio once threw on a closed context here).
        await awayAndBack(page, 1000);
        await page.waitForTimeout(800);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  });
