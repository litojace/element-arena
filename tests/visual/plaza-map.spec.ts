import { expect, test, type Page } from "@playwright/test";
import { openPlaza, snap } from "./helpers";
import {
  PLAZA,
  PLAZA_PLACES,
  PLAZA_QUESTS,
  plazaPlaceOf,
  plazaPlaces,
} from "../../packages/shared/src/plaza";

/*
 * The Plaza map (plaza-map.ts): a Map button and the map board by the
 * square open it; it shows every place and sends you walking there. Each
 * daily quest still to do has a Go button to its place.
 */
/** The harness is a development build: the story's gate is open in it. */
const places = plazaPlaces({ story: true });
const me = (page: Page) =>
  page.evaluate(() => {
    const b = (window as any).__plazaWorld.bodyOf("local");
    return { x: b.x, y: b.y };
  });
async function box(page: Page, sel: string) {
  return page.locator(sel).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left,
      y: r.top,
      r: r.right,
      b: r.bottom,
      w: r.width,
      h: r.height,
    };
  });
}

for (const viewport of [
  { width: 1440, height: 900, inset: null },
  { width: 667, height: 375, inset: null },
  {
    width: 852,
    height: 393,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
]) {
  test(`the Plaza map fits and its places walk you there at ${viewport.width}x${viewport.height}${viewport.inset ? " with a Dynamic Island" : ""}`, async ({
    browser,
  }, info) => {
    const phone = viewport.width < 1000;
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openPlaza(page);
      if (viewport.inset)
        await page.evaluate((inset) => {
          for (const [key, value] of Object.entries(inset))
            document.documentElement.style.setProperty(
              `--safe-${key}`,
              `${value}px`,
            );
        }, viewport.inset);
      await page.click("#pz-map-btn");
      const map = page.locator("#pz-map");
      await expect(map).toBeVisible();
      // Every place: a pin on the map and a row in the list.
      await expect(map.locator(".pz-pin")).toHaveCount(places.length);
      await expect(map.locator(".pz-map-list button")).toHaveCount(
        places.length,
      );
      // You are on it, where you stand.
      await expect(map.locator(".pz-map-dots .me")).toHaveCount(1);
      // Inside the safe area, the picture keeps the Plaza's shape and every
      // pin sits on the picture.
      const inset = viewport.inset ?? { left: 0, right: 0, bottom: 0, top: 0 };
      const panel = await box(page, ".pz-map-panel");
      expect(panel.x).toBeGreaterThanOrEqual(inset.left - 0.5);
      expect(panel.r).toBeLessThanOrEqual(viewport.width - inset.right + 0.5);
      expect(panel.b).toBeLessThanOrEqual(viewport.height - inset.bottom + 0.5);
      const view = await box(page, ".pz-map-view");
      expect(view.w / view.h).toBeCloseTo(27 / 17, 1);
      expect(view.h).toBeGreaterThan(phone ? 150 : 300);
      expect(view.b).toBeLessThanOrEqual(panel.b);
      for (const p of places) {
        const pin = await box(page, `.pz-pin[data-place="${p.id}"]`);
        const cx = pin.x + pin.w / 2,
          cy = pin.y + pin.h / 2;
        expect(cx, p.id).toBeGreaterThan(view.x - 1);
        expect(cx, p.id).toBeLessThan(view.r + 1);
        expect(cy, p.id).toBeGreaterThan(view.y - 1);
        expect(cy, p.id).toBeLessThan(view.b + 1);
      }
      // Where pins carry their names (not on a phone): each pin whole on
      // the picture and none over another ("Photo Spot" covered the Runway's
      // pin and the picture's edge cut "TOP DASH board": UI audit, 27 Nov).
      if (!phone) {
        const pins = await map.locator(".pz-pin").evaluateAll((els) =>
          els.map((el) => {
            const r = el.getBoundingClientRect();
            return {
              id: (el as HTMLElement).dataset.place!,
              x: r.left,
              y: r.top,
              r: r.right,
              b: r.bottom,
            };
          }),
        );
        const outside = pins
          .filter(
            (pin) =>
              pin.x < view.x - 0.5 ||
              pin.r > view.r + 0.5 ||
              pin.y < view.y - 0.5 ||
              pin.b > view.b + 0.5,
          )
          .map((pin) => pin.id);
        const over: string[] = [];
        pins.forEach((a, i) =>
          pins.slice(i + 1).forEach((b) => {
            if (a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b)
              over.push(`${a.id} over ${b.id}`);
          }),
        );
        expect(outside, "pins past the picture's edge").toEqual([]);
        expect(over, "pins over each other").toEqual([]);
      }
      // Close is the kit's round one, at the size every Lobby panel's is.
      const close = map.locator('[data-map="close"]');
      await expect(close).toHaveClass(/\bui-icon-btn\b/);
      const closeBox = await box(page, '[data-map="close"]');
      expect(closeBox.w).toBe(phone ? 32 : 44);
      expect(closeBox.h).toBe(closeBox.w);
      // A quest's coin is the digits' size, on their middle (0.35em over the
      // baseline: a stray margin once put it 2 px under them), and the rows
      // with one are as tall as those without.
      const coins = await page.evaluate(() =>
        Array.from(document.querySelectorAll("#pz-map-list small.q")).map(
          (s) => {
            const probe = document.createElement("i");
            probe.style.cssText =
              "display:inline-block;width:0;height:0;margin:0;padding:0";
            s.append(probe);
            const baseline = probe.getBoundingClientRect().bottom;
            probe.remove();
            const c = s.querySelector("svg")!.getBoundingClientRect();
            const em = parseFloat(getComputedStyle(s).fontSize);
            return {
              off: c.top + c.height / 2 - (baseline - 0.35 * em),
              size: c.height / em,
            };
          },
        ),
      );
      expect(coins.length).toBeGreaterThan(0);
      for (const c of coins) {
        expect(Math.abs(c.off), JSON.stringify(c)).toBeLessThan(0.75);
        expect(c.size).toBeCloseTo(1.35, 1);
      }
      const heights = await map
        .locator(".pz-map-list button")
        .evaluateAll((bs) => bs.map((b) => b.getBoundingClientRect().height));
      expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1.5);
      await snap(page, info, `plaza-map-${viewport.width}`);
      // Go: the map closes and you walk toward the pond.
      const pond = PLAZA_PLACES.find((p) => p.id === "pond")!;
      const from = await me(page);
      await map.locator('.pz-map-list [data-place="pond"]').click();
      await expect(map).toBeHidden();
      await expect(page.locator("#toast")).toContainText(
        "Walking to Fishing pond",
      );
      await expect
        .poll(async () => {
          const at = await me(page);
          return Math.hypot(at.x - pond.x, at.y - pond.y);
        })
        .toBeLessThan(Math.hypot(from.x - pond.x, from.y - pond.y) - 120);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("M opens and closes the map; a quest's Go walks you to its place", async ({
  page,
}) => {
  const errors = await openPlaza(page);
  await page.locator(".plaza-layer").focus();
  await page.keyboard.press("m");
  await expect(page.locator("#pz-map")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#pz-map")).toBeHidden();
  await page.keyboard.press("m");
  await expect(page.locator("#pz-map")).toBeVisible();
  await page.keyboard.press("m");
  await expect(page.locator("#pz-map")).toBeHidden();
  // Each quest still to do has a Go to where it is done (the done one has none).
  const goal = plazaPlaceOf("goal")!;
  await page.click("#pz-quests [data-qopen]");
  const go = page.locator(`#pz-quests [data-go="${goal.id}"]`);
  await expect(go).toBeVisible();
  await expect(page.locator('#pz-quests [data-go="photo"]')).toHaveCount(0);
  const from = await me(page);
  await go.click();
  await expect
    .poll(async () => {
      const at = await me(page);
      return Math.hypot(at.x - goal.x, at.y - goal.y);
    })
    .toBeLessThan(Math.hypot(from.x - goal.x, from.y - goal.y) - 120);
  expect(errors).toEqual([]);
});

test("the map board by the square opens the map", async ({ page }) => {
  const errors = await openPlaza(page);
  await page.evaluate(() => (window as any).__plazaPosition(1080, 1300));
  const act = page.locator("#pz-interact");
  await expect(act).toBeVisible();
  await expect(act).toContainText("Plaza map");
  await act.click();
  await expect(page.locator("#pz-map")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Plaza today is a round button that opens its list, on a phone too", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openPlaza(page);
    const btn = page.locator("#pz-quests [data-qopen]"),
      panel = page.locator("#pz-qpanel");
    // Folded: the quests still to do on its badge (one of six is done).
    await expect(btn).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
    await expect(page.locator("#pz-quests .pz-qbadge")).toHaveText(
      String(PLAZA_QUESTS.length - 1),
    );
    const box = (await btn.boundingBox())!;
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await expect(panel).toBeVisible();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(panel.locator(".pz-q")).toHaveCount(PLAZA_QUESTS.length);
    // Its ✕ folds it again.
    await panel.locator("[data-qclose]").tap();
    await expect(panel).toBeHidden();
    await expect(btn).toHaveAttribute("aria-expanded", "false");
    // A tap on the Plaza beside it folds it too, without walking you.
    await btn.tap();
    await expect(panel).toBeVisible();
    await page.touchscreen.tap(400, 200);
    await expect(panel).toBeHidden();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("a movement key takes back a Go walk; a jump doesn't", async ({
  page,
}) => {
  const errors = await openPlaza(page);
  const at = () =>
    page.evaluate(() => {
      const b = (window as any).__plazaWorld.bodyOf("local");
      return { x: b.x, y: b.y };
    });
  await page.locator(".plaza-layer").focus();
  // Go to the pond, then jump on the way: still walking there.
  await page.keyboard.press("m");
  await page.locator('.pz-map-list [data-place="pond"]').click();
  await page.waitForTimeout(400);
  await page.keyboard.press(" ");
  const a = await at();
  await expect
    .poll(
      async () => {
        const b = await at();
        return Math.hypot(b.x - a.x, b.y - a.y);
      },
      { timeout: 20_000 },
    )
    .toBeGreaterThan(80);
  // (Polled: on a CI runner the Plaza can take seconds to get going.)
  // A tap of a movement key: the walk stops once it's let go. The keys
  // go to the Plaza (the map's list button had focus), held until the page
  // has drawn twice: on a CI runner at 4 fps a 120 ms tap fell between
  // frames, and the walk went on 191 px.
  await page.locator(".plaza-layer").focus();
  const focused = await page.evaluate(
    () => document.activeElement?.className ?? "",
  );
  await page.keyboard.down("a");
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );
  await page.waitForTimeout(120);
  await page.keyboard.up("a");
  // Stopped: half a second on (the server's copy is a snapshot behind),
  // it stands still (three looks in a row) within a couple of frames'
  // walk of where it was. (A slow page passes the stop on a frame or two
  // later; the old bug walked on to the pond.)
  await page.waitForTimeout(500);
  const c = await at();
  let last = c,
    still = 0;
  for (let i = 0; i < 40 && still < 3; i++) {
    await page.waitForTimeout(250);
    const b = await at();
    still = Math.hypot(b.x - last.x, b.y - last.y) < 1 ? still + 1 : 0;
    last = b;
  }
  const frameMs = await page.evaluate(
    () =>
      new Promise<number>((done) => {
        const t: number[] = [];
        const f = (n: number) => {
          t.push(n);
          if (t.length < 21) requestAnimationFrame(f);
          else {
            const d = t
              .slice(1)
              .map((x, i) => x - t[i])
              .sort((a, b) => a - b);
            done(d[Math.floor(d.length * 0.9)]);
          }
        };
        requestAnimationFrame(f);
      }),
  );
  const walkedOn = Math.hypot(last.x - c.x, last.y - c.y),
    bound = (2 * PLAZA.speed * frameMs) / 1000 + 6;
  expect(still, "stands still").toBe(3);
  expect(
    walkedOn,
    `walked on after the key (focus "${focused}", slow frames ${Math.round(frameMs)} ms, bound ${Math.round(bound)} px)`,
  ).toBeLessThan(bound);
  expect(errors).toEqual([]);
});

test("on a phone, moving the joystick takes back a Go walk", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openPlaza(page);
    const at = () =>
      page.evaluate(() => {
        const b = (window as any).__plazaWorld.bodyOf("local");
        return { x: b.x, y: b.y };
      });
    await page.click("#pz-map-btn");
    await page.locator('.pz-map-list [data-place="pond"]').click();
    // Walking there (or the stop below would prove nothing).
    const a = await at();
    await expect
      .poll(
        async () => {
          const b = await at();
          return Math.hypot(b.x - a.x, b.y - a.y);
        },
        { timeout: 20_000 },
      )
      .toBeGreaterThan(40);
    // A short push on the stick, then let go.
    const joy = (await page.locator("#pz-joy").boundingBox())!;
    const ox = joy.x + joy.width * 0.3,
      oy = joy.y + joy.height * 0.6;
    const ev = (type: string, x: number, y: number) =>
      page.locator("#pz-joy").dispatchEvent(type, {
        pointerId: 7,
        pointerType: "touch",
        clientX: x,
        clientY: y,
        bubbles: true,
        isPrimary: true,
      });
    await ev("pointerdown", ox, oy);
    await ev("pointermove", ox - 40, oy);
    await page.waitForTimeout(150);
    await ev("pointerup", ox - 40, oy);
    // Standing still: two looks 300 ms apart agree. Not a fixed half
    // second: the stick is held for a whole frame, so on a slow device one
    // long frame after it is let go still carries you once (22 px at 8x CPU
    // throttle, 1 run in 8; 52 px on CI, #1050), and then you stand.
    let c = await at();
    await expect(async () => {
      const was = c;
      await page.waitForTimeout(300);
      c = await at();
      expect(Math.hypot(c.x - was.x, c.y - was.y)).toBeLessThan(1);
    }).toPass({ timeout: 10_000, intervals: [0] });
    // Stopped by the stick, short of the pond: a walk that went on stands
    // still too, but there (the way is about a second long).
    const pond = PLAZA_PLACES.find((p) => p.id === "pond")!;
    expect(Math.hypot(pond.x - c.x, pond.y - c.y)).toBeGreaterThan(30);
    // And the walk does not start again.
    await page.waitForTimeout(800);
    const d = await at();
    expect(Math.hypot(d.x - c.x, d.y - c.y)).toBeLessThan(6);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

/**
 * Until the server's copy stands still: no move for a second, or for twice
 * the longest frame so far if that is longer (a frame of 1.3 s once put four
 * still looks 250 ms apart between two frames, and the walk was taken for
 * over before it was, #791). Needs `window.__walkFrame` (the longest frame).
 */
async function settled(
  page: Page,
  server: () => Promise<{ x: number; y: number }>,
) {
  let last = await server(),
    stillFor = 0,
    still = false;
  const trail: string[] = [];
  // 70 s by the clock (280 looks 250 ms apart, as it was meant): on a
  // slowed page each look also waits for the page to answer, so 280 looks
  // took minutes and the test's own timeout ended it without a word
  // (#1019). Now a walk that never stands still fails with its trail.
  const started = Date.now();
  for (let i = 0; Date.now() - started < 70_000 && !still; i++) {
    await page.waitForTimeout(250);
    const b = await server();
    const frame = await page.evaluate(() => (window as any).__walkFrame ?? 0);
    stillFor = Math.hypot(b.x - last.x, b.y - last.y) < 1 ? stillFor + 250 : 0;
    still = stillFor >= Math.max(1000, 2 * frame);
    last = b;
    if (i % 8 === 0) trail.push(`${Math.round(b.x)},${Math.round(b.y)}`);
  }
  return { still, last, trail };
}

// A device under 20 fps: the browser moved you only 0.05 s a frame while
// the server moved you for the time that really passed, so a Go walk
// stopped late on the server and its copy walked on past the place (40-66
// px with the CPU slowed 6x; on a CI runner, off the end of the dock). Now
// you move by the real time, in the server's own steps.
test("on a slow device a Go walk stops where it was going", async ({
  page,
}) => {
  // Two walks, each up to 30 s to start and 70 s to stand still, after the
  // frame-rate readings. It ran 54 s to 2.5 min on CI's runners in the
  // week to 6 Dec, and three runs in seventeen reached the old 150 s on
  // commits where nothing about the walk had changed (#1019).
  test.setTimeout(300_000);
  const errors = await openPlaza(page);
  // Slowed to about 10 frames a second, whatever the machine: 4x here (60
  // fps), less on a CI runner that already draws the Plaza slowly. A fixed
  // 4x on top of a CI runner went far below that, where the harness's
  // in-page server (slowed with the page) misses its own ticks.
  const frameRate = () =>
    page.evaluate(
      () =>
        new Promise<[number, number]>((done) => {
          const t: number[] = [];
          const f = (n: number) => {
            t.push(n);
            if (t.length < 31) requestAnimationFrame(f);
            else {
              const d = t
                .slice(1)
                .map((x, i) => x - t[i])
                .sort((a, b) => a - b);
              done([1000 / d[d.length >> 1], d[Math.floor(d.length * 0.9)]]);
            }
          };
          requestAnimationFrame(f);
        }),
    );
  const [fps] = await frameRate();
  const rate = Math.min(4, Math.max(1, fps / 10));
  await (
    await page.context().newCDPSession(page)
  ).send("Emulation.setCPUThrottlingRate", { rate });
  // You can't stop finer than one frame's walk: the bound is the walk in
  // one of the page's slow frames (its 90th percentile, as it now draws),
  // at the Boba speed if you have it, and a little (24 px at least). A CI
  // runner drawing the Plaza at 4 fps walks 60 px a frame; before #364
  // the walk ended 108-151 px off at 3-4 fps.
  const [slowFps, slowFrameMs] = await frameRate();
  const boosted = await page.evaluate(
    () => (window as any).__plaza.P.boost > 0,
  );
  const bound = Math.max(
    24,
    (PLAZA.speed * (boosted ? PLAZA.boba.speed : 1) * slowFrameMs) / 1000 + 8,
  );
  const server = () =>
    page.evaluate(() => {
      const b = (window as any).__plazaWorld.bodyOf("local");
      return { x: b.x, y: b.y };
    });
  // The longest frame during each walk: a CI runner can stall for seconds
  // now and then (frames of 1.1 s at its 90th percentile and longer ones,
  // 29 Nov, #769), and a frame longer than the one measured above carries
  // you further, on the server too. The bound is one frame's walk at the
  // longest frame the walk had, never less than the measured one.
  const longestFrame = () =>
    page.evaluate(() => {
      const w = window as any;
      const m = w.__walkFrame ?? 0;
      w.__walkFrame = 0;
      return m;
    });
  await page.evaluate(() => {
    const w = window as any;
    w.__walkFrame = 0;
    let last = performance.now();
    const f = (t: number) => {
      w.__walkFrame = Math.max(w.__walkFrame, t - last);
      last = t;
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
  for (const id of ["pond", "cafe"]) {
    const p = PLAZA_PLACES.find((x) => x.id === id)!;
    await page.click("#pz-map-btn");
    await longestFrame();
    const from = await server();
    await page.locator(`.pz-map-list [data-place="${id}"]`).click();
    // The walk under way first: on a starved CI runner it began more than a
    // second after the tap, and four still looks at the start were taken
    // for its end (675 px short of the pond, the longest frame 283 ms,
    // 29 Nov, #769).
    await expect
      .poll(
        async () => {
          const b = await server();
          return Math.hypot(b.x - from.x, b.y - from.y);
        },
        { timeout: 30_000, message: `${id}: the walk starts` },
      )
      .toBeGreaterThan(12);
    const { still, last, trail } = await settled(page, server);
    const longest = await longestFrame();
    const walkBound = Math.max(
      bound,
      (PLAZA.speed * (boosted ? PLAZA.boba.speed : 1) * longest) / 1000 + 8,
    );
    const said = `${id} (page at ${Math.round(fps)} fps, slowed ${rate.toFixed(1)}x to ${Math.round(slowFps)} fps, slow frames ${Math.round(slowFrameMs)} ms, longest in the walk ${Math.round(longest)} ms, bound ${Math.round(walkBound)} px; the server's copy every 2 s: ${trail.join(" ")})`;
    expect(still, said).toBe(true);
    expect(Math.hypot(last.x - p.x, last.y - p.y), said).toBeLessThan(
      walkBound,
    );
  }
  expect(errors).toEqual([]);
});

// Frames a second or more apart (a CI runner starved for seconds: #791):
// the walk used to swing past each turn and back for good, the server a
// frame behind where the browser saw you, and to stand still for a frame
// at each turn. Animation frames held to one every 0.9-1.7 s, the in-page
// server on its timers as usual.
test("with frames a second apart a Go walk still ends at its place", async ({
  page,
}) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => {
    const w = window as any,
      raf = window.requestAnimationFrame.bind(window);
    let queue: FrameRequestCallback[] = [],
      next = 0,
      n = 0;
    window.requestAnimationFrame = (cb) => {
      if (!w.__slowFrames) return raf(cb);
      queue.push(cb);
      return 0;
    };
    setInterval(() => {
      if (!w.__slowFrames || !queue.length || performance.now() < next) return;
      // 0.9, 1.3, 1.7, 1.1, 1.5 s, and round again.
      next = performance.now() + 900 + ((n++ * 400) % 1000);
      const due = queue;
      queue = [];
      raf((t) => due.forEach((cb) => cb(t)));
    }, 5);
  });
  const errors = await openPlaza(page);
  const server = () =>
    page.evaluate(() => {
      const b = (window as any).__plazaWorld.bodyOf("local");
      return { x: b.x, y: b.y };
    });
  const p = PLAZA_PLACES.find((x) => x.id === "pond")!;
  await page.click("#pz-map-btn");
  await page.evaluate(() => {
    const w = window as any;
    w.__walkFrame = 0;
    let last = performance.now();
    const f = (t: number) => {
      w.__walkFrame = Math.max(w.__walkFrame, t - last);
      last = t;
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    w.__slowFrames = true;
  });
  const from = await server();
  await page.locator('.pz-map-list [data-place="pond"]').click();
  await expect
    .poll(
      async () => {
        const b = await server();
        return Math.hypot(b.x - from.x, b.y - from.y);
      },
      { timeout: 30_000 },
    )
    .toBeGreaterThan(12);
  const { still, last, trail } = await settled(page, server);
  const off = Math.hypot(last.x - p.x, last.y - p.y);
  // Before the fix the walk never stood still (the swing). Where it stops:
  // no finer than one frame's walk at the longest frame, as the test above
  // has it (CI's starved renderer ended 61 and 161 px off, 1 Dec, #794;
  // 20-33 px here).
  const longest = await page.evaluate(() => (window as any).__walkFrame);
  const bound = Math.max(60, (PLAZA.speed * longest) / 1000 + 8);
  const said = `${Math.round(off)} px off, longest frame ${Math.round(longest)} ms, bound ${Math.round(bound)} px: ${trail.join(" ")}`;
  expect(still, said).toBe(true);
  expect(off, said).toBeLessThan(bound);
  await page.evaluate(() => ((window as any).__slowFrames = false));
  expect(errors).toEqual([]);
});
