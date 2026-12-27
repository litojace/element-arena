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
 * - Rubbing along a tree, a bench or a lamp post, the browser (a frame at a
 *   time) and the server (a tick at a time) slid you at different speeds:
 *   a body's width apart within a second, and the correction drew you
 *   after the server's copy. Both now step you on one grid
 *   (PLAZA_STEP_MS, docs/network-performance.md section 25).
 * - The first thing you did after coming in was drawn back and on again:
 *   until the server had answered your first stick or dash, the browser
 *   followed its spot for you, which was from before you moved
 *   (PlazaPrediction.awaitingFirst, section 27).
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
    const c = [...w.__plazaWorld.copies.values()][0].pitch.match;
    c.bots.splice(0);
    Object.assign(c.ball, { x: 2500, y: 1100, vx: 0, vy: 0, vz: 0, lock: 0 });
    w.__plazaPosition(spot.x, spot.y);
    w.__plaza.place(spot);
  }, SPOT);
}

type Walk = {
  /** How far you walked right while the key was down (px). */
  walked: number;
  /**
   * Your slowest and fastest pace while walking, over any stretch of frames
   * 250 ms or longer, as a share of the walking speed: 1 is a steady walk.
   * A pull back shows as a slow stretch, the pull on again as a fast one.
   */
  slowest: number;
  fastest: number;
  /** How far you moved after you had stopped (px): the pull back at rest. */
  after: number;
  /** How far the browser and the server have you apart at the end (px). */
  apart: number;
  frames: number;
  /**
   * The longest gap between two frames of the walk (ms), up to the frame
   * after you let go: the stop goes out in it, and until then the server
   * walks you on.
   */
  longest: number;
};
/**
 * Hold D until you have walked for `ms` (from the first frame that moved
 * you: a slow runner can take most of a second to draw the frame after the
 * key goes down), let go, and watch your x every frame.
 */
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
        let t0 = 0,
          longest = 0,
          stopSeen = false;
        key("keydown");
        // (The frame's own time, which the scene walks you by: read in the
        // callback, a busy runner's clock is a few ms on by then.)
        const tick = (t: number) => {
          frames++;
          t0 ||= t;
          if (down) {
            if (path.length || P.x - x0 > 1) path.push({ t, x: P.x });
            if (path.length > 1)
              longest = Math.max(longest, t - path[path.length - 2].t);
            if (
              (path.length && t - path[0].t >= ms) ||
              // Never moved (a page that isn't drawing): give up.
              t - t0 > 10_000
            ) {
              down = false;
              upAt = t;
              walked = P.x - x0;
              key("keyup");
            }
          } else {
            if (!stopSeen) longest = Math.max(longest, t - upAt);
            stopSeen = true;
            // Stopped (the stop goes out within a frame or two of letting go).
            if (!stoppedAt && t - upAt > 400) stoppedAt = { t, x: P.x };
          }
          if (!down && t - upAt > 1800) {
            let slowest = Infinity,
              fastest = 0;
            for (let i = 0; i < path.length; i++)
              for (let j = i + 1; j < path.length; j++) {
                const dt = path[j].t - path[i].t;
                if (dt < 250) continue;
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
              longest: Math.round(longest),
            });
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );
}
/**
 * A walk a starved runner drew too little of to judge: a frame of it came
 * a second late (past a second the browser itself walks you less than the
 * time that passed), or it hardly moved. Another walk is measured in its
 * place. (CI's runner draws the first frame of every walk 0.65-0.8 s late:
 * the browser walks you through all of that, and the pace reads 1.)
 */
const starved = (w: Walk) => w.longest > 950 || w.walked < 120;
/** A steady walk that ends where the server ends it. */
function steady(w: Walk, all: string) {
  expect(w.walked, all).toBeGreaterThan(120);
  expect(w.slowest, all).toBeGreaterThan(0.75);
  expect(w.fastest, all).toBeLessThan(1.25);
  expect(w.after, all).toBeLessThan(4);
  expect(w.apart, all).toBeLessThan(4);
}

/**
 * Standing: wait until the browser and the server have you on one point,
 * with nothing left to ease in. A test puts you back on its starting spot
 * out of band, and the snapshots still on their way show the new spot at
 * moments you stood on the old one. From over 200 px the scene goes there
 * at once; from nearer (after a walk a starved runner cut short) it eases
 * you off the spot and back, which took over 1.5 s here, and the next walk
 * then set off 0.016 px from the server's copy and was corrected by 0.1 px.
 */
async function linedUp(page: Page) {
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const w = window as any;
          const now = () => {
            const b = w.__plazaWorld.bodyOf("local"),
              C = w.__plaza.C;
            return {
              corrected: w.__plaza.corrected() as number,
              apart: Math.hypot(b.x - C.x, b.y - C.y),
            };
          };
          const a = now();
          await new Promise((done) => setTimeout(done, 700));
          const b = now();
          return a.corrected === b.corrected && b.apart < 1e-6;
        }),
      {
        message: "standing, you and the server never came onto one point",
        timeout: 30_000,
      },
    )
    .toBe(true);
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
  const walks: Walk[] = [],
    skipped: Walk[] = [];
  for (let i = 0; walks.length < 3 && i < 8; i++) {
    await standOnOpenGround(page);
    // Longer than the browser used to remember the stop you stand on (3 s).
    await page.waitForTimeout(3600);
    const w = await walkRight(page, 900);
    (starved(w) ? skipped : walks).push(w);
  }
  const all = JSON.stringify({ walks, skipped });
  expect(walks.length, all).toBe(3);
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
  // Not while the move back to the spot is still being eased in: asleep it
  // stops, and the rest is drawn during the walk that is measured (on slow
  // frames you slept up to 400 px from the server's copy; main's CI read it
  // as 1.5 times the walking speed, 25 Dec).
  await linedUp(page);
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
  // copy ran ahead, and back by 46 px here when you let go. (What you moved
  // after stopping is judged whatever the runner's frame rate; the pace
  // only where the walk was drawn.)
  const all = JSON.stringify(w);
  expect(w.after, all).toBeLessThan(4);
  expect(w.apart, all).toBeLessThan(4);
  if (!starved(w)) steady(w, all);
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

/**
 * Stand until the scene draws steadily: five frames in a row under 0.6 s
 * each (or 20 s, whatever it draws). A runner is at its busiest in the
 * first seconds after the Plaza opens: main's CI drew frames of 5.6 and
 * 7.8 s there (9 Dec), and the first thing you do can be done once a visit.
 */
function calm(page: Page) {
  return page.evaluate(
    () =>
      new Promise<void>((done) => {
        let t0 = 0,
          last = 0,
          steady = 0;
        const tick = (t: number) => {
          t0 ||= t;
          steady = last && t - last < 600 ? steady + 1 : 0;
          last = t;
          if (steady >= 5 || t - t0 > 20_000) return done();
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
}

/**
 * Dash (J) as you stand, and watch where you are every frame for `ms`: how
 * far the dash took you, and how far you then slid back toward where you
 * stood (px, every step back added up). With `hitch`, the frame the key
 * goes down in takes that long (ms).
 *
 * `longest` is the longest frame from the one the dash started in: a frame
 * over a second while it is in flight steps the rest of it that much late
 * (plaza-step-clock.ts), as it does a walk's. The frame the key goes down
 * in is not counted: a dash starts, and is stamped, inside the next frame's
 * own steps (plaza-scene.ts, `startAsked`), however long that frame took.
 */
function dashAndWatch(page: Page, ms: number, hitch = 0) {
  return page.evaluate(
    ([ms, hitch]) =>
      new Promise<{
        moved: number;
        back: number;
        apart: number;
        longest: number;
      }>((done) => {
        const w = window as any;
        const C = w.__plaza.C,
          layer = document.querySelector(".plaza-layer")!;
        const from = { x: C.x, y: C.y },
          far = () => Math.hypot(C.x - from.x, C.y - from.y);
        let frames = 0,
          pressedAt = 0,
          startedAt = 0,
          last = 0,
          was = 0,
          furthest = 0,
          back = 0,
          longest = 0;
        const tick = (t: number) => {
          if (startedAt) longest = Math.max(longest, t - last);
          last = t;
          if (++frames === 3) {
            pressedAt = t;
            layer.dispatchEvent(
              new KeyboardEvent("keydown", { key: "j", bubbles: true }),
            );
            // The rest of this frame: the page is busy for `hitch` ms.
            const until = performance.now() + hitch;
            while (performance.now() < until);
          }
          const d = far();
          if (!startedAt && d > 1) startedAt = t;
          furthest = Math.max(furthest, d);
          if (d < was) back += was - d;
          was = d;
          if (
            !pressedAt ||
            // Never dashed (a page that isn't drawing): give up.
            (!startedAt && t - pressedAt < 10_000) ||
            (startedAt && t - startedAt < ms)
          )
            return requestAnimationFrame(tick);
          const b = w.__plazaWorld.bodyOf("local");
          done({
            moved: furthest,
            back,
            apart: Math.hypot(b.x - C.x, b.y - C.y),
            longest: Math.round(longest),
          });
        };
        requestAnimationFrame(tick);
      }),
    [ms, hitch],
  );
}

// The first thing you do in a visit can be watched once a visit, so a
// starved runner's try (a frame over a second: plaza-step-clock.ts) is
// made again in a new visit.
const VISITS = 4;

test("the first walk after coming in isn't drawn back while its stick is on its way", async ({
  page,
}) => {
  test.setTimeout(360_000);
  type First = Walk & { corrected: number };
  const skipped: First[] = [];
  let first: First | undefined, errors: string[] | undefined;
  for (let visit = 0; !first && visit < VISITS; visit++) {
    errors = await openPlaza(page);
    // A far-off server on a phone's mobile data: 400 ms each way, so the
    // answer to your first stick comes most of a second after you set off.
    await addLatency(page, 400);
    await standOnOpenGround(page);
    await page.waitForTimeout(1500);
    await calm(page);
    await linedUp(page);
    const before = await page.evaluate(() =>
      (window as any).__plaza.corrected(),
    );
    const w = await walkRight(page, 900);
    const walk = {
      ...w,
      corrected: await page.evaluate(
        (before) => (window as any).__plaza.corrected() - before,
        before,
      ),
    };
    if (starved(w)) skipped.push(walk);
    else first = walk;
  }
  const all = JSON.stringify({ first, skipped });
  console.log(`first walk: ${all}`);
  expect(first, all).toBeTruthy();
  // Before: once 100 px from where you stood, eased back toward it until
  // the answer came (the walk fell to a third of its speed), then drawn on
  // again after you had stopped: 60 px of correction here, and 20 px at
  // 250 ms each way.
  steady(first!, all);
  expect(first!.corrected, all).toBeLessThan(4);
  expect(errors).toEqual([]);
});

// Pressed in an ordinary frame, and in one that takes 1.3 s (a phone's
// hitch as you come in).
for (const hitch of [0, 1300])
  test(`a dash as the first thing you do after coming in stays where it took you${hitch ? `, pressed in a frame of ${hitch} ms` : ""}`, async ({
    page,
  }) => {
    test.setTimeout(360_000);
    type Dash = Awaited<ReturnType<typeof dashAndWatch>> & {
      corrected: number;
    };
    const skipped: Dash[] = [];
    let first: Dash | undefined, errors: string[] | undefined;
    for (let visit = 0; !first && visit < VISITS; visit++) {
      errors = await openPlaza(page);
      // A phone's mobile data: 120 ms each way.
      await addLatency(page, 120);
      await standOnOpenGround(page);
      await page.waitForTimeout(1500);
      await calm(page);
      await linedUp(page);
      const before = await page.evaluate(() =>
        (window as any).__plaza.corrected(),
      );
      // Long enough for the dash (0.18 s) and for its answer to come.
      const d = await dashAndWatch(page, 2500, hitch);
      const dash = {
        ...d,
        corrected: await page.evaluate(
          (before) => (window as any).__plaza.corrected() - before,
          before,
        ),
      };
      if (d.longest > 950 || d.moved < 1) skipped.push(dash);
      else first = dash;
    }
    const all = JSON.stringify({ first, skipped });
    console.log(`first dash${hitch ? ` (${hitch} ms frame)` : ""}: ${all}`);
    expect(first, all).toBeTruthy();
    // The dash went its length (122 px) …
    expect(first!.moved, all).toBeGreaterThan(100);
    // … once, and you stayed there. Before, in an ordinary frame: standing
    // 122 px from the server's spot for you, you slid back toward it until
    // the answer came, then on again (38 and 72 px back in two runs here,
    // 11 px at 60 ms each way, 103 px at 250 ms). And pressed in a frame
    // over a second, the dash was stepped that much after its stamp: the
    // server's was eased in on top of it and taken back (out to 222 px and
    // back to 122 with a 1.3 s frame; on main's CI, 244.8 and 122.4).
    expect(first!.moved, all).toBeLessThan(130);
    expect(first!.back, all).toBeLessThan(1);
    expect(first!.corrected, all).toBeLessThan(1);
    expect(first!.apart, all).toBeLessThan(1);
    expect(errors).toEqual([]);
  });

test("rubbing round a lamp post, you and the server come out on one spot", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const errors = await openPlaza(page);
  await addLatency(page, 120);
  // A lamp post with clear ground round it (PLAZA_LAMPS[5]), walked into a
  // little off its middle: the slide round it is where the two came apart.
  const LAMP = { x: 1195, y: 652 };
  type Run = Walk & { corrected: number; slid: number };
  const runs: Run[] = [],
    skipped: Run[] = [];
  for (let i = 0; runs.length < 3 && i < 8; i++) {
    // Three ways in: 2, 3 and 4 px off the post's middle.
    const from = { x: LAMP.x - 90, y: LAMP.y + 2 + runs.length };
    await page.evaluate((spot) => {
      const w = window as any;
      w.__plazaPosition(spot.x, spot.y);
      w.__plaza.place(spot);
    }, from);
    // Standing: the two line up on one point before the walk.
    await page.waitForTimeout(1500);
    await linedUp(page);
    const before = await page.evaluate(() =>
      (window as any).__plaza.corrected(),
    );
    const w = await walkRight(page, 1300);
    const run = {
      ...w,
      ...(await page.evaluate(
        ([before, y0]) => {
          const d = (window as any).__plaza;
          return { corrected: d.corrected() - before, slid: d.C.y - y0 };
        },
        [before, from.y],
      )),
    };
    // A frame over a second walks you one second of it, and the correction
    // brings what the server walked meanwhile (plaza-step-clock.ts): that
    // walk is drawn on by design, so another is measured in its place, as
    // in the first test. (On main's CI, 9 Dec, the first walk after the
    // Plaza opened had a frame of 1183 ms, and of 1383 ms on the retry, and
    // was corrected by exactly the 180 and 380 ms past the second: 43.2 and
    // 91.2 px. The two walks after it, frames of 533-717 ms: 0.)
    (starved(w) ? skipped : runs).push(run);
  }
  const all = JSON.stringify({ runs, skipped });
  // On the record when it passes too: how near a second the frames came.
  console.log(`lamp post walks: ${all}`);
  expect(runs.length, all).toBe(3);
  for (const r of runs) {
    // It did go round the post (a clear walk keeps its y) …
    expect(Math.abs(r.slid), all).toBeGreaterThan(15);
    // … on the server's own path: nothing to correct, on the way or after.
    expect(r.corrected, all).toBeLessThan(0.05);
    expect(r.apart, all).toBeLessThan(0.05);
    expect(r.after, all).toBeLessThan(0.05);
  }
  expect(errors).toEqual([]);
});
