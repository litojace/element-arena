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
 * TEMPORARY (#1009), removed before this merges: what WebGL was asked to do
 * in each frame from the thumb landing to the first tap, and what it was
 * asked for the first time (a program, a blend, a target, an upload).
 */
async function watchGl(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    const log = (w.__glTrace = {
      on: false,
      frames: [] as unknown[],
      first: [] as unknown[],
      info: "",
    });
    let counts: Record<string, number> = {};
    const frame = (now: number) => {
      if (log.on && log.frames.length < 120)
        log.frames.push({ at: Math.round(now), ...counts });
      counts = {};
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    const original = HTMLCanvasElement.prototype.getContext;
    (HTMLCanvasElement.prototype as any).getContext = function (
      type: string,
      ...rest: unknown[]
    ) {
      const gl = (original as any).call(this, type, ...rest);
      if (!gl || !/webgl/.test(type) || gl.__watched) return gl;
      gl.__watched = true;
      try {
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        log.info = `${navigator.hardwareConcurrency} cores; ${ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ""}`;
      } catch {}
      const seen = new Set<string>();
      const ids = new Map<unknown, number>();
      const idOf = (o: unknown) => {
        if (!o) return -1;
        if (!ids.has(o)) ids.set(o, ids.size);
        return ids.get(o);
      };
      let program = -1,
        blend = "",
        target = -1,
        caps = "";
      const first = (key: string) => {
        if (seen.has(key)) return;
        seen.add(key);
        if (log.on) log.first.push({ at: Math.round(performance.now()), key });
      };
      const proto = Object.getPrototypeOf(gl);
      for (const name of Object.getOwnPropertyNames(proto)) {
        let fn: unknown;
        try {
          fn = gl[name];
        } catch {
          continue;
        }
        if (typeof fn !== "function") continue;
        gl[name] = function (...args: any[]) {
          counts[name] = (counts[name] ?? 0) + 1;
          if (name === "useProgram") program = idOf(args[0])!;
          else if (name === "bindFramebuffer") target = idOf(args[1])!;
          else if (name.startsWith("blend"))
            blend = `${name}(${args.join(",")})`;
          else if (name === "enable" || name === "disable")
            caps = `${name}:${args[0]}`;
          else if (name === "drawArrays" || name === "drawElements") {
            first(`draw p${program} ${blend} fb${target}`);
            first(`draw p${program} mode${args[0]} ${caps}`);
          } else if (
            /^(tex(Sub)?Image2D|compileShader|linkProgram|copyTex|readPixels|generateMipmap|framebufferTexture2D|stencil|colorMask|depth)/.test(
              name,
            )
          ) {
            const src = args[args.length - 1];
            const size = src && src.width ? ` ${src.width}x${src.height}` : "";
            if (
              log.on &&
              log.first.length < 200 &&
              /Image2D|Shader|Program|Mipmap/.test(name)
            )
              log.first.push({
                at: Math.round(performance.now()),
                key: name + size,
              });
            else first(`${name}(${args.slice(0, 3).join(",")})`);
          }
          return (fn as Function).apply(gl, args);
        };
      }
      return gl;
    };
  });
}

async function duel(page: Page) {
  await watchGl(page);
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    expect(body).toContain("const netMeter = new NetMeter();");
    await route.fulfill({
      response,
      body: body.replace(
        "const netMeter = new NetMeter();",
        "const netMeter = new NetMeter();window.__inputMeter=netMeter;",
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
 * the run's output, not only timed (#1009: 1.3 s once, on some CI machines
 * only).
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
  await page.evaluate(() => ((window as any).__glTrace.on = true));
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
      // TEMPORARY (#1009): see watchGl.
      console.log(
        `PRESS_LATENCY_GL ${mode} ${JSON.stringify(await page.evaluate(() => (window as any).__glTrace))}`,
      );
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
