import { expect, test, type CDPSession, type Page } from "@playwright/test";
import { openHub, openPlayPanel, createRoom, pushUntilBattle } from "./helpers";

/**
 * A press's wait from the touch to its handler (battle-perf.ts,
 * `eventToHandlerP95`), on a phone held sideways with the CPU slowed 4×,
 * one thumb resting on the joystick and the other finger tapping buttons:
 * the way a duel is played.
 *
 * Production (iOS home-screen app, 59 fps) reported 0.7–0.8 s at p95 and
 * 1.35 s at worst, with the frames steady. WebKit stamps every touch and
 * pointer event with `touches.anyObject.timestamp`
 * (WKTouchEventsGestureRecognizer `_recordTouches`): the last change of
 * ANY finger down, so a thumb held still on the stick hands a skill tap the
 * time that thumb last moved. "stale" replays that: each tap carries the
 * thumb's last-move time, as WebKit would give it. The meter must not count
 * that as waiting (touch-stamp.ts).
 *
 * "real" taps carry their own time (Chromium's): the actual wait for a
 * handler on this slowed CPU.
 */
const TAPS = 12;

/**
 * The fight is on show: its scene is made and has drawn a second of frames
 * with none over 100 ms. `phase: "playing"` opens the room with no briefing
 * or countdown, which is where a real match loads its arena: the controls
 * show at once, and the scene is made a second or two later, with the
 * court to paint and every picture to hand to the GPU in its first frames.
 * pushUntilBattle's 1.2 s was usually enough for that; when it was not
 * (#1009), the taps began in the scene's fifth frame and the test timed the
 * arena loading: 1.3 s before the first tap's handler ran. A player gets
 * the controls after that load (the briefing's "I'm ready" waits for it),
 * so the taps wait for it too. Nothing is touched or cast while waiting.
 */
async function battleDrawn(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        const load = (window as any).__battleLoad as () => { create: number };
        let last = performance.now(),
          calmSince = last;
        const tick = (now: number) => {
          if (!load().create || now - last > 100) calmSince = now;
          last = now;
          if (now - calmSince >= 1000) done();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
}

async function duel(page: Page) {
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    expect(body).toContain("const netMeter = new NetMeter();");
    await route.fulfill({
      response,
      body: body.replace(
        "const netMeter = new NetMeter();",
        "const netMeter = new NetMeter();window.__inputMeter=netMeter;window.__battleLoad=()=>battleLoadMarks;",
      ),
    });
  });
  const errors = await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await expect(
    page.locator('#mobile-controls [data-action="attack"]'),
  ).toBeVisible();
  await battleDrawn(page);
  return errors;
}

/** Centres of the buttons tapped, in CSS px. */
async function targets(page: Page) {
  return page.evaluate(() =>
    [
      '[data-action="attack"]',
      '[data-action="dash"]',
      '[data-action="jump"]',
    ].map((s) => {
      const r = document
        .querySelector(`#mobile-controls ${s}`)!
        .getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }),
  );
}

/**
 * Where the time went while the taps were played, for the log: every frame
 * the page took over 250 ms to draw, with what ran in it (the browser's
 * long-animation-frame entries: scripts by function, style and layout) and
 * what was touched just before. A stall the meter reports is then named in
 * the run's output, not only timed (#1009: the arena still loading).
 */
async function watchFrames(page: Page) {
  await page.evaluate(() => {
    const trace = { touches: [] as unknown[], frames: [] as unknown[] };
    (window as any).__pressTrace = trace;
    const at = () => Math.round(performance.now());
    window.addEventListener(
      "pointerdown",
      (event) => {
        const on = event.target as Element | null;
        const action = on?.closest?.("[data-action]");
        trace.touches.push({
          at: at(),
          on: action?.getAttribute("data-action") ?? on?.id ?? "",
        });
      },
      { capture: true, passive: true },
    );
    let last = performance.now();
    const tick = (now: number) => {
      if (now - last > 250)
        trace.frames.push({
          gap: Math.round(now - last),
          from: Math.round(last),
        });
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as any[]) {
          if (entry.duration < 250) continue;
          trace.frames.push({
            longFrame: Math.round(entry.duration),
            from: Math.round(entry.startTime),
            render: Math.round(entry.renderStart - entry.startTime),
            style: Math.round(
              entry.startTime + entry.duration - entry.styleAndLayoutStart,
            ),
            scripts: (entry.scripts ?? [])
              .filter((s: any) => s.duration >= 20)
              .map((s: any) => ({
                ms: Math.round(s.duration),
                forced: Math.round(s.forcedStyleAndLayoutDuration),
                invoker: s.invoker,
                at: `${s.sourceURL.split("/").pop()?.split("?")[0]}:${s.sourceFunctionName}`,
              })),
          });
        }
      }).observe({ type: "long-animation-frame" });
    } catch {
      // A browser without long-animation-frame: the gaps alone.
    }
  });
}

async function play(page: Page, cdp: CDPSession, stale: boolean) {
  const vp = page.viewportSize()!;
  const stick = { x: vp.width * 0.18, y: vp.height * 0.7, id: 1 };
  const buttons = await targets(page);
  await watchFrames(page);
  await page.evaluate(() => {
    (window as any).__inputMeter.reset();
  });
  // The thumb lands on the stick and pushes, then rests still.
  const now = () => Date.now() / 1000;
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [stick],
  });
  // The thumb's last move, stamped with the time WebKit later hands the
  // taps (the same value, as anyObject's timestamp is).
  const thumbMoved = now();
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ ...stick, x: stick.x + 30 }],
    timestamp: thumbMoved,
  });
  const thumb = { ...stick, x: stick.x + 30 };
  for (let i = 0; i < TAPS; i++) {
    await page.waitForTimeout(350 + (i % 3) * 150);
    const b = buttons[i % buttons.length];
    const finger = { x: b.x, y: b.y, id: 2 };
    // WebKit: the event's time is any finger's last change (the still thumb).
    const at = stale ? { timestamp: thumbMoved } : {};
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [thumb, finger],
      ...at,
    });
    await page.waitForTimeout(60);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      // (CDP: a touchEnd lists the points that lift.)
      touchPoints: [finger],
      ...at,
    });
  }
  await page.waitForTimeout(400);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [thumb],
  });
  return page.evaluate(() => (window as any).__inputMeter.summary());
}

for (const mode of ["real", "stale"] as const)
  test(`press latency, thumb on the stick, 4x CPU (${mode} timestamps)`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await duel(page);
      const cdp = await context.newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const meter = await play(page, cdp, mode === "stale");
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      const trace = await page.evaluate(() => (window as any).__pressTrace);
      if (trace.frames.length)
        console.log(`PRESS_LATENCY_FRAMES ${mode} ${JSON.stringify(trace)}`);
      console.log(
        `PRESS_LATENCY ${mode} ${JSON.stringify({
          pressSamples: meter.pressSamples,
          pressStale: meter.pressStale,
          eventToHandlerP95: meter.eventToHandlerP95,
          handlerToSendP95: meter.handlerToSendP95,
          pressToSendP95: meter.pressToSendP95,
          slowInputs: meter.slowInputs,
        })}`,
      );
      // A tap's handler runs within a few frames of the touch. This
      // machine draws on the CPU: at 4× a frame here takes 60–140 ms, so the
      // limit is a few of those (production phones draw at 59 fps).
      if (mode === "real") {
        expect(meter.pressSamples).toBeGreaterThanOrEqual(TAPS - 2);
        expect(meter.pressStale ?? 0).toBe(0);
        expect(meter.eventToHandlerP95).toBeLessThan(400);
      } else {
        // Another finger's old time is not a wait: never counted as one.
        expect(meter.pressStale).toBeGreaterThanOrEqual(TAPS - 2);
        expect(meter.eventToHandlerP95 ?? 0).toBeLessThan(400);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
