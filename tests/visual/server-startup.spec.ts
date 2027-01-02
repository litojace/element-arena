import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { box, inside, snap } from "./helpers";

async function coldServer(page: Page) {
  await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: `${await response.text()}
const originalStartupFetch = window.fetch.bind(window);
window.__startupProfileRequests = 0;
window.__startupHealthRequests = 0;
window.fetch = async (input, init) => {
  const path = new URL(String(input), location.href).pathname;
  if (path === '/api/health') {
    window.__startupHealthRequests++;
    return new Promise((resolve, reject) => {
      window.__releaseStartup = () => resolve(Response.json({ok:true}));
      init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), {once:true});
    });
  }
  if (path === '/api/account') window.__startupProfileRequests++;
  return originalStartupFetch(input, init);
};`,
    });
  });
}

/**
 * How long entering the hub may take. Not the game's own promise (the curtain
 * lifts 12 s after the server answers at the latest, CURTAIN_CAP_MS): on CI's
 * slowest runner each step takes three times as long, and the curtain lifted
 * just past 20 s (2 Jan 2027).
 */
const ENTRY_MS = 45_000;

/** Connect the hub (the harness's socket waits to be told) until the curtain lifts. */
async function enterHub(page: Page) {
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__sock?.fire("connect"));
        return page.locator("#server-startup").count();
      },
      { timeout: ENTRY_MS, intervals: [300, 500] },
    )
    .toBe(0);
  await expect(page.locator("body")).not.toHaveClass(/gate-active/);
  await expect(page.locator("#lobby-play")).toBeVisible();
}

for (const size of [
  { width: 1440, height: 900 },
  { width: 844, height: 390 },
  { width: 844, height: 280 },
]) {
  test(`cold startup waits before loading a profile and fits ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: size,
      isMobile: size.width < 1000,
      hasTouch: size.width < 1000,
    });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await coldServer(page);
      await page.goto("/");
      const panel = page.locator("#server-startup");
      await expect(panel).toBeVisible();
      // Its one line, under the bar (the heading is a stopped start's).
      await expect(panel.locator("h2")).toBeHidden();
      await expect(panel.locator("p")).toContainText(/\S/);
      // The runner (startup-runner.ts): the fighter's own side view, drawn.
      const runner = panel.locator(".server-startup-runner");
      await expect(runner.locator("svg .fighter-character")).toHaveCount(1);
      await page.evaluate(() => document.fonts.ready);
      const logo = await box(page, ".server-startup-brand");
      const loading = await box(page, ".server-startup-loading");
      for (const rect of [logo, loading]) {
        expect(inside(rect, { x: 0, y: 0, ...size })).toBe(true);
        expect(Math.abs(rect.x + rect.width / 2 - size.width / 2)).toBeLessThan(
          1,
        );
      }
      expect(logo.y + logo.height).toBeLessThanOrEqual(loading.y);
      // It stands on the bar, at the end of the fill, clear of the name,
      // with the line under the bar (how it runs: "the startup runner's legs keep
      // pace", below).
      const place = await panel.evaluate((el) => {
        const r = (s: string) => {
          const b = el.querySelector(s)!.getBoundingClientRect();
          return { x: b.x, y: b.y, width: b.width, height: b.height };
        };
        return {
          runner: r(".server-startup-runner"),
          bar: r(".server-startup-progress"),
          fill: r(".server-startup-progress > i"),
          line: r(".server-startup-loading p"),
        };
      });
      expect(inside(place.runner, { x: 0, y: 0, ...size })).toBe(true);
      expect(place.runner.width).toBeCloseTo(place.runner.height, 0);
      expect(place.runner.y).toBeGreaterThanOrEqual(logo.y + logo.height);
      expect(place.line.y).toBeGreaterThanOrEqual(
        place.bar.y + place.bar.height,
      );
      // Feet on the bar (the drawing keeps a little room under them).
      const feet = place.runner.y + place.runner.height * 0.915;
      expect(Math.abs(feet - place.bar.y)).toBeLessThanOrEqual(3);
      // Its middle a little behind the end of the fill (both glide there).
      const fillEnd = place.fill.x + place.fill.width;
      const middle = place.runner.x + place.runner.width / 2;
      expect(middle).toBeLessThanOrEqual(fillEnd + 2);
      expect(fillEnd - middle).toBeLessThanOrEqual(place.runner.width * 0.3);
      const progress = panel.getByRole("progressbar");
      await expect(progress).toBeVisible();
      await expect(progress).not.toHaveAttribute("aria-valuenow");
      const before = await progress.evaluate((el) =>
        Number(
          (el as HTMLElement).style.getPropertyValue("--startup-progress"),
        ),
      );
      await expect
        .poll(() =>
          progress.evaluate((el) =>
            Number(
              (el as HTMLElement).style.getPropertyValue("--startup-progress"),
            ),
          ),
        )
        .toBeGreaterThan(before);
      expect(
        await progress.evaluate((el) =>
          Number(
            (el as HTMLElement).style.getPropertyValue("--startup-progress"),
          ),
        ),
      ).toBeLessThan(0.93);
      expect(
        inside(await box(page, ".server-startup-card"), {
          x: 0,
          y: 0,
          ...size,
        }),
      ).toBe(true);
      expect(
        await page.evaluate(() => (window as any).__startupProfileRequests),
      ).toBe(0);
      expect(
        await page.evaluate(() => (window as any).__startupHealthRequests),
      ).toBe(1);
      await snap(page, info, `server-waking-${size.width}x${size.height}`);
      await progress.evaluate((el) => {
        new MutationObserver((_mutations, observer) => {
          if (el.getAttribute("aria-valuenow") === "100") {
            // The bar completes only over a finished hub: profile and coins.
            (window as any).__startupCompleted =
              !document.body.classList.contains("gate-active") &&
              !!document.querySelector("#account-profile") &&
              !!document.querySelector("#account-coins > *");
            observer.disconnect();
          }
        }).observe(el, {
          attributes: true,
          attributeFilter: ["aria-valuenow"],
        });
      });
      await page.evaluate(() => (window as any).__releaseStartup());
      // The server answering no longer lifts the curtain: it stays over the
      // profile load and the connection, so the hub never fills in on screen.
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__startupProfileRequests),
        )
        .toBe(1);
      await enterHub(page);
      expect(
        await page.evaluate(() => (window as any).__startupCompleted),
      ).toBe(true);
      await expect(page.locator("#toast")).not.toContainText(
        /couldn't load|taking longer|Connection lost/,
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("offline startup resumes without a login error when the network returns", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as any).__online = false;
    Object.defineProperty(navigator, "onLine", {
      get: () => (window as any).__online,
    });
  });
  await page.goto("/");
  await expect(page.locator("#server-startup")).toContainText("You’re offline");
  const progress = page.getByRole("progressbar", {
    name: "Game server connection",
  });
  const paused = await progress.evaluate((el) =>
    (el as HTMLElement).style.getPropertyValue("--startup-progress"),
  );
  await page.waitForTimeout(350);
  expect(
    await progress.evaluate((el) =>
      (el as HTMLElement).style.getPropertyValue("--startup-progress"),
    ),
  ).toBe(paused);
  await page.evaluate(() => {
    (window as any).__online = true;
  });
  // A profile error would leave the front door up instead of the hub.
  await enterHub(page);
  await expect(page.locator("#toast")).not.toContainText(
    "couldn't load your profile",
  );
});

// Every champion's arms swing from the shoulder as it runs (owner, 28 Nov:
// a paw flew clear of the body). Each limb turns about the battle rig's
// joint (startup-runner.ts); turned about a point of its own box (50% 14%),
// the shoulder itself travelled and the arm ended a gap away from the body
// at each end of its swing.
test("the startup runner's arms and legs swing from their joints", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 844, height: 390 });
  await coldServer(page);
  await page.goto("/");
  const runner = page.locator("#server-startup .server-startup-runner");
  await expect(runner.locator("svg .fighter-character")).toHaveCount(1);
  const src = (path: string) =>
    "/@fs" + fileURLToPath(new URL(`../../${path}`, import.meta.url));
  const moved = await page.evaluate(
    async ([shared, startup, design, profile]) => {
      const { CHARACTERS } = await import(/* @vite-ignore */ shared);
      const { runnerMarkup } = await import(/* @vite-ignore */ startup);
      const { proportioned } = await import(/* @vite-ignore */ design);
      const { profilePivot } = await import(/* @vite-ignore */ profile);
      const host = document.querySelector<HTMLElement>(
        ".server-startup-runner",
      )!;
      host.style.visibility = "hidden";
      // A runner of our own beside the page's, so the page never redraws it.
      const box = document.createElement("span");
      box.className = "server-startup-runner is-running";
      host.after(box);
      const found: string[] = [];
      for (const id of Object.keys(CHARACTERS)) {
        box.innerHTML = runnerMarkup(id);
        // Each end of the swing (curtain/runner-motion.ts writes the pose).
        for (const at of [-1, 1]) {
          box.style.setProperty("--gait-step", String(at));
          for (const part of ["armL", "armR", "legL", "legR"]) {
            const el = box.querySelector<SVGGraphicsElement>(
              `.fighter-${part}`,
            );
            const joint = profilePivot(id, "right", part);
            if (!el || !joint) continue;
            const [x, y] = proportioned(part, ...joint);
            // The joint as the swung part draws it, and as its parent
            // (the unswung body) does: the same point when it swings
            // about its joint.
            const swung = new DOMPoint(x, y).matrixTransform(
              el.getScreenCTM()!,
            );
            const still = new DOMPoint(x, y).matrixTransform(
              (el.parentNode as SVGGraphicsElement).getScreenCTM()!,
            );
            // In the drawing's units: a leg also steps 2 up and down
            // (server-connection.css); an arm only turns.
            const scale = Math.hypot(
              el.getScreenCTM()!.a,
              el.getScreenCTM()!.b,
            );
            const off =
              Math.hypot(swung.x - still.x, swung.y - still.y) / scale;
            if (off > (part.startsWith("leg") ? 2.1 : 0.1))
              found.push(`${id} ${part} at ${at}: ${off.toFixed(1)}`);
          }
        }
      }
      box.remove();
      return found;
    },
    [
      src("packages/shared/src/index.ts"),
      src("apps/client/src/startup-runner.ts"),
      src("apps/client/src/creature-design.ts"),
      src("apps/client/src/creature-profile.ts"),
    ],
  );
  expect(moved).toEqual([]);
});

// The runner never moves through layout (owner, 15 Dec: on iPhone Safari a
// runner slid by `left` under its drop shadow left stale copies of itself on
// the curtain, a row of tails at 88% and a stack of half runners at 100%).
// It rides a track slid by transform on a layer of its own, so its pixels are
// never painted into the curtain behind it. Watched on every frame from the
// first step to the curtain lifting: one runner, one drawing, its layout box
// never moving while the track carries it along the bar.
test("one startup runner rides the bar on its own layer, never by layout", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 852, height: 393 });
  await coldServer(page);
  await page.goto("/");
  const runner = page.locator("#server-startup .server-startup-runner");
  await expect(runner.locator("svg .fighter-character")).toHaveCount(1);
  const layer = await page.evaluate(() => {
    const track = document.querySelector(
      "#server-startup .server-startup-track",
    );
    if (!track) return null;
    const runner = track.querySelector(".server-startup-runner")!;
    return {
      willChange: getComputedStyle(track).willChange,
      glide: getComputedStyle(track).transitionDuration,
      runnerGlide: getComputedStyle(runner).transitionDuration,
    };
  });
  expect(layer, "the runner rides a .server-startup-track").not.toBeNull();
  expect(layer!.willChange).toContain("transform");
  // Moved frame by frame (curtain/runner-motion.ts), by no transition.
  expect(layer!.glide).toBe("0s");
  expect(layer!.runnerGlide).toBe("0s");
  await page.evaluate(() => {
    const w = window as any;
    w.__runnerFrames = [];
    const sample = () => {
      const panel = document.querySelector("#server-startup");
      if (!panel) return;
      const box = panel.querySelector<HTMLElement>(".server-startup-runner");
      const fill = panel.querySelector(".server-startup-progress > i");
      w.__runnerFrames.push({
        runners: document.querySelectorAll(".server-startup-runner").length,
        drawings: document.querySelectorAll(
          ".server-startup-runner svg .fighter-character",
        ).length,
        offsetLeft: box?.offsetLeft ?? null,
        x: box?.getBoundingClientRect().x ?? null,
        fillEnd: fill?.getBoundingClientRect().right ?? null,
      });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.waitForTimeout(400);
  await page.evaluate(() => (window as any).__releaseStartup());
  await enterHub(page);
  const frames: {
    runners: number;
    drawings: number;
    offsetLeft: number | null;
    x: number | null;
    fillEnd: number | null;
  }[] = await page.evaluate(() => (window as any).__runnerFrames);
  expect(frames.length).toBeGreaterThan(10);
  for (const frame of frames) {
    expect(frame.runners).toBe(1);
    expect(frame.drawings).toBe(1);
  }
  // Its layout box stays put; the track's transform carries it.
  expect(new Set(frames.map((f) => f.offsetLeft)).size).toBe(1);
  const xs = frames.map((f) => f.x!);
  expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(200);
  // And it still stands at the end of the fill once the bar is full.
  const last = frames[frames.length - 1];
  expect(Math.abs(last.fillEnd! - last.x!)).toBeLessThan(140);
});

// The runner's legs keep pace with how fast it goes (owner, 17 Dec). On
// main they stepped five times a second whatever the bar did: on the spot
// while a waking server crept the bar 2 px a second, racing past at up to
// 900 px a second when a startup step jumped it, and the runner (slid on the
// compositor) ran up to 150 px ahead of the fill (sized on the busy main
// thread). Watched on every frame of a start at 667×375: the runner at the
// fill's end, no legs swinging while it stands, no gliding past its stride.
test("the startup runner's legs keep pace with its glide, at the fill's end", async ({
  browser,
}) => {
  test.setTimeout(90_000);
  const size = { width: 667, height: 375 };
  const context = await browser.newContext({
    viewport: size,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await coldServer(page);
    await page.goto("/");
    const runner = page.locator("#server-startup .server-startup-runner");
    await expect(runner.locator("svg .fighter-character")).toHaveCount(1);
    // Its shadow stays (owner, 17 Dec: "it looks good and fits"): the hard
    // drop shadow and the drawing's floor shadow on the bar.
    expect(await runner.evaluate((el) => getComputedStyle(el).filter)).toBe(
      "drop-shadow(rgba(13, 13, 15, 0.28) 4px 4px 0px)",
    );
    await expect(runner.locator(".fighter-shadow")).toHaveCount(1);
    const leg = await page.evaluate(
      async (path) =>
        (await import(/* @vite-ignore */ path)).runnerLeg("voltkit"),
      "/@fs" +
        fileURLToPath(
          new URL("../../apps/client/src/startup-runner.ts", import.meta.url),
        ),
    );
    await page.evaluate(() => {
      const w = window as any;
      w.__gaitFrames = [];
      const note = (t: number, panel: Element) => {
        const track = panel.querySelector(".server-startup-track");
        const fill = panel.querySelector(".server-startup-progress > i");
        const box = panel.querySelector(".server-startup-runner");
        const legL = box?.querySelector(".fighter-legL");
        if (track && fill && box && legL) {
          const m = new DOMMatrix(getComputedStyle(legL).transform);
          w.__gaitFrames.push({
            t,
            x: new DOMMatrix(getComputedStyle(track).transform).e,
            fill: fill.getBoundingClientRect().width,
            leg: (Math.atan2(m.b, m.a) * 180) / Math.PI,
            step: Number(
              (box as HTMLElement).style.getPropertyValue("--gait-step"),
            ),
            lean: Number(
              (box as HTMLElement).style.getPropertyValue("--gait-lean"),
            ),
            height: box.getBoundingClientRect().height,
            bar: track.getBoundingClientRect().width,
            leaving: panel.classList.contains("is-leaving"),
          });
        }
      };
      const sample = (t: number) => {
        const panel = document.querySelector("#server-startup");
        if (!panel) return;
        note(t, panel);
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
      // The fade's first moment too: a busy page can draw no frame between
      // it and the curtain's end (CI, 29 to 31 Dec 2026).
      const curtain = document.querySelector("#server-startup")!;
      const fade = new MutationObserver(() => {
        if (!curtain.classList.contains("is-leaving")) return;
        fade.disconnect();
        note(performance.now(), curtain);
      });
      fade.observe(curtain, { attributeFilter: ["class"] });
    });
    // The server wakes for three seconds (the bar creeps), and longer where
    // the page draws few frames, then the startup steps jump it along.
    await page.waitForTimeout(3000);
    await page.waitForFunction(
      () => (window as any).__gaitFrames.length > 30,
      null,
      { timeout: 30_000 },
    );
    await page.evaluate(() => (window as any).__releaseStartup());
    await enterHub(page);
    const frames: {
      t: number;
      x: number;
      fill: number;
      leg: number;
      step: number;
      lean: number;
      height: number;
      bar: number;
      leaving: boolean;
    }[] = await page.evaluate(() => (window as any).__gaitFrames);
    expect(frames.length).toBeGreaterThan(30);
    // At the fill's end on every frame.
    for (const f of frames) expect(Math.abs(f.x - f.fill)).toBeLessThan(1.5);
    // The curtain never waits for it (it fades when it always did), and the
    // runner is at the bar's end as it fades, on every frame of the fade
    // (the fade itself puts it there where the page drew no frame for it
    // to run on: the test after this one).
    const fading = frames.filter((f) => f.leaving);
    expect(fading.length, "the curtain fades").toBeGreaterThan(0);
    expect(Math.max(...fading.map((f) => f.bar - f.x))).toBeLessThan(1.5);
    // It crossed the bar, and ran to do it.
    expect(frames.at(-1)!.x - frames[0].x).toBeGreaterThan(300);
    // Its swing reached a run's, and the drawn leg is the pose's on every
    // frame (16 degrees a step, server-connection.css). Not the widest leg
    // seen: a page drawing a frame every 100 ms or slower shows one frame a
    // step, the legs at the same point of their swing each time, wherever
    // that is (CI drew them at 6.9 degrees throughout, the issue #1539).
    expect(Math.max(...frames.map((f) => f.lean))).toBeGreaterThan(0.5);
    for (const f of frames)
      expect(
        Math.abs(f.leg + 16 * f.step),
        `leg at ${f.t | 0} ms`,
      ).toBeLessThan(0.5);
    // Half-second windows: legs that swing move the body, and a body that
    // goes far swings its legs (a step covers at most two leg lengths per
    // leg sweep of 16 degrees; half that, for the swing's fade in and out).
    const legPx = leg * frames[0].height;
    const problems: string[] = [];
    for (
      let start = frames[0].t;
      start + 500 <= frames.at(-1)!.t;
      start += 100
    ) {
      const w = frames.filter((f) => f.t >= start && f.t <= start + 500);
      // Legs are seen only on the frames drawn: a busy page's long frames
      // hide the steps between them.
      if (w.length < 3 || w.some((f, i) => i > 0 && f.t - w[i - 1].t > 50))
        continue;
      const px = w.at(-1)!.x - w[0].x;
      let swung = 0;
      for (let i = 1; i < w.length; i++)
        swung += Math.abs(w[i].leg - w[i - 1].leg);
      if (swung > 30 && px < 3)
        problems.push(
          `on the spot at ${start | 0} ms: ${swung | 0} deg, ${px.toFixed(1)} px`,
        );
      if (px > 40 && swung < (px / (2 * legPx)) * 16 * 0.5)
        problems.push(
          `sliding at ${start | 0} ms: ${px | 0} px, ${swung | 0} deg`,
        );
    }
    expect(problems).toEqual([]);
  } finally {
    await context.close();
  }
});

// The curtain fades on a timer; the runner moves on the frames the page
// draws. A page too busy to draw in the beat between the bar filling and the
// fade (the Lobby being built on a slow phone, or on CI's renderer) faded
// the curtain with the runner still short of the bar's end (the issue #1539,
// 22 Dec). Here no frame is given to the page from the release to the fade.
test("the startup runner is at the bar's end when the curtain fades, on a page too busy to draw", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const w = window as any;
    const draw = window.requestAnimationFrame.bind(window);
    const waiting: FrameRequestCallback[] = [];
    w.__holdFrames = false;
    window.requestAnimationFrame = (run) => {
      if (!w.__holdFrames) return draw(run);
      waiting.push(run);
      return 0;
    };
    w.__drawHeldFrames = () => {
      w.__holdFrames = false;
      for (const run of waiting.splice(0)) draw(run);
    };
  });
  await coldServer(page);
  await page.goto("/");
  const runner = page.locator("#server-startup .server-startup-runner");
  await expect(runner.locator("svg .fighter-character")).toHaveCount(1);
  await page.evaluate(() => {
    const w = window as any;
    const panel = document.querySelector<HTMLElement>("#server-startup")!;
    const meter = panel.querySelector<HTMLElement>(".server-startup-progress")!;
    const track = panel.querySelector(".server-startup-track")!;
    const shown = () => Number(meter.style.getPropertyValue("--startup-shown"));
    new MutationObserver(() => {
      // The release: the bar is full, the fade is a beat away.
      if (!w.__atRelease && !panel.hasAttribute("aria-busy")) {
        w.__atRelease = { shown: shown() };
        w.__holdFrames = true;
      }
      if (!w.__atFade && panel.classList.contains("is-leaving")) {
        w.__atFade = {
          shown: shown(),
          x: new DOMMatrix(getComputedStyle(track).transform).e,
          bar: track.getBoundingClientRect().width,
        };
        w.__drawHeldFrames();
      }
    }).observe(panel, { attributes: true });
  });
  await page.evaluate(() => (window as any).__releaseStartup());
  await enterHub(page);
  const { atRelease, atFade } = await page.evaluate(() => ({
    atRelease: (window as any).__atRelease,
    atFade: (window as any).__atFade,
  }));
  // It still had some way to go when the bar filled (or this shows nothing).
  expect(atRelease.shown).toBeLessThan(0.99);
  expect(atFade.shown).toBe(1);
  expect(Math.abs(atFade.bar - atFade.x)).toBeLessThan(1.5);
});

test("the startup runner respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await coldServer(page);
  await page.goto("/");
  await expect(page.locator("#server-startup")).toBeVisible();
  const animations = await page
    .locator("#server-startup")
    .evaluate((el) => el.getAnimations({ subtree: true }).length);
  expect(animations).toBe(0);
});

test("a startup timeout exposes a working retry without reloading the page", async ({
  page,
}) => {
  await page.route(/\/server-startup\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    expect(body).toContain("deadlineMs:");
    await route.fulfill({
      response,
      body: body
        .replace(/deadlineMs:\s*[\d_e]+/, "deadlineMs: 2000")
        .replace(/requestMs:\s*[\d_e]+/, "requestMs: 800")
        .replace(/retryMs:\s*[\d_e]+/, "retryMs: 100"),
    });
  });
  await coldServer(page);
  await page.goto("/");
  const retry = page.locator("#server-startup button");
  await expect(retry).toBeVisible();
  await expect(page.locator("#server-startup")).toContainText("taking longer");
  // A start that stopped has no bar over the sky: what to press instead.
  const progress = page.locator("#server-startup .server-startup-progress");
  await expect(progress).toBeHidden();
  const paused = await progress.evaluate((el) =>
    (el as HTMLElement).style.getPropertyValue("--startup-progress"),
  );
  await page.waitForTimeout(350);
  expect(
    await progress.evaluate((el) =>
      (el as HTMLElement).style.getPropertyValue("--startup-progress"),
    ),
  ).toBe(paused);
  const before = await page.evaluate(
    () => (window as any).__startupHealthRequests,
  );
  await retry.click();
  await expect
    .poll(() => page.evaluate(() => (window as any).__startupHealthRequests))
    .toBeGreaterThan(before);
  await page.evaluate(() => (window as any).__releaseStartup());
  await expect
    .poll(() => page.evaluate(() => (window as any).__startupProfileRequests))
    .toBe(1);
  await enterHub(page);
});

test("a token refresh during cold start connects once with the fresh token", async ({
  page,
}) => {
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    const marker = 'window.dispatchEvent(new Event("arena:ready"));';
    expect(body).toContain(marker);
    await route.fulfill({
      response,
      body: body.replace(marker, "window.__account=accountsUI;" + marker),
    });
  });
  await coldServer(page);
  await page.goto("/");
  await expect(page.locator("#server-startup")).toBeVisible();
  await page.evaluate(() => {
    const w = window as any;
    w.__startupConnects = [];
    w.__sock.connect = () => {
      w.__startupConnects.push(w.__sock.auth.accessToken);
      return w.__sock;
    };
    void w.__account.setSession({
      ...w.__account.session,
      access_token: "fresh-token",
    });
    w.__releaseStartup();
  });
  await expect
    .poll(() => page.evaluate(() => (window as any).__startupConnects))
    .toEqual(["fresh-token"]);
  await expect
    .poll(() => page.evaluate(() => (window as any).__startupProfileRequests))
    .toBe(1);
});

test("the short phone retry layout fits without covering the logo or progress", async ({
  browser,
}, info) => {
  const size = { width: 844, height: 280 };
  const context = await browser.newContext({
    viewport: size,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(() =>
      Object.defineProperty(navigator, "onLine", { get: () => false }),
    );
    await page.route(/\/server-startup\.ts(?:\?|$)/, async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: (await response.text()).replace(
          /deadlineMs:\s*[\d_e]+/,
          "deadlineMs: 1500",
        ),
      });
    });
    await page.goto("/");
    const retry = page.locator("#server-startup button");
    await expect(retry).toBeVisible();
    const logo = await box(page, ".server-startup-brand");
    const footer = await box(page, ".server-startup-loading");
    for (const rect of [
      logo,
      footer,
      await box(page, "#server-startup button"),
    ])
      expect(inside(rect, { x: 0, y: 0, ...size })).toBe(true);
    expect(logo.y + logo.height).toBeLessThan(footer.y);
    // The heading owns up to it; "Opening the arena…" would not be true.
    await expect(page.locator("#server-startup h2")).toHaveText(
      "Connection paused",
    );
    await snap(page, info, "server-starforged-retry-844x280");
  } finally {
    await context.close();
  }
});

test("unavailable fonts still allow connection and entry", async ({ page }) => {
  // The startup screens draw the name in two font files at a fixed address
  // (index.html, server-connection.css); without them, system fonts.
  await page.route(/\/assets\/fonts\/(anton|archivo)-/, (route) =>
    route.abort(),
  );
  await coldServer(page);
  await page.goto("/");
  await expect(page.locator("#server-startup")).toBeVisible();
  await expect(
    page
      .locator("#server-startup")
      .getByRole("heading", { name: "TussleTails", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("progressbar", { name: "Game server connection" }),
  ).toBeVisible();
  await page.evaluate(() => (window as any).__releaseStartup());
  await expect
    .poll(() => page.evaluate(() => (window as any).__startupProfileRequests))
    .toBe(1);
  await enterHub(page);
});

test("the startup runner still fits after turning the phone upright and back", async ({
  browser,
}) => {
  const land = { width: 956, height: 440 };
  const context = await browser.newContext({
    viewport: land,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await coldServer(page);
    await page.goto("/");
    await expect(page.locator("#server-startup")).toBeVisible();
    await page.setViewportSize({ width: 440, height: 956 });
    await page.waitForTimeout(300);
    await page.setViewportSize(land);
    await page.waitForTimeout(300);
    const logo = await box(page, ".server-startup-brand");
    const runner = await box(page, ".server-startup-runner");
    const loading = await box(page, ".server-startup-loading");
    const bar = await box(page, ".server-startup-progress");
    expect(logo.y + logo.height).toBeLessThanOrEqual(loading.y);
    expect(runner.y).toBeGreaterThanOrEqual(logo.y + logo.height);
    expect(runner.width).toBeCloseTo(runner.height, 0);
    expect(
      Math.abs(runner.y + runner.height * 0.915 - bar.y),
    ).toBeLessThanOrEqual(3);
  } finally {
    await context.close();
  }
});
