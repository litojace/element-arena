import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { plazaGround } from "../../apps/client/src/plaza/plaza-cosmetics";
import { openPlaza, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import {
  PLAZA_DOCK,
  PLAZA_FISH,
  PLAZA_FISHING,
  PLAZA_POND,
  PLAZA_SPOTS,
} from "../../packages/shared/src/plaza";

// Fishing mode at the pond: the round Fish button at the dock opens it (the
// camera comes in close, fishing's own buttons replace the walking ones),
// Cast, the bite, Reel!, the fish leaps in, Leave. The harness runs the
// real PlazaWorld (harness/plaza-sim.ts), which decides the fish; the
// bite waits for __plazaBiteNow (__plazaBiteAfter holds it off).
const SPOT = PLAZA_SPOTS.find((s) => s.id === "fish")!;
const mode = (page: Page) =>
  page.evaluate(() => (window as any).__plaza.fishingMode);
const phase = async (page: Page) => (await mode(page)).phase;
const toast = (page: Page) => page.locator("#toast");
const act = (page: Page) => page.locator("#pz-fish-act");
/**
 * What the Plaza is doing, for a failure's message: its own health, where
 * the server has you, what has focus, and whether the page still gets
 * animation frames at all. Never waits long itself.
 */
function plazaHealth(page: Page) {
  const health = page.evaluate(async () => {
    const w = window as any,
      b = w.__plazaWorld.bodyOf("local");
    const raf = await new Promise<string>((done) => {
      const t0 = performance.now();
      requestAnimationFrame(() =>
        done(`${Math.round(performance.now() - t0)}ms`),
      );
      setTimeout(() => done("none in 2s"), 2000);
    });
    return {
      ...w.__plaza.health(),
      mode: w.__plaza.fishingMode?.phase ?? null,
      server: b && { x: Math.round(b.x), y: Math.round(b.y) },
      focus: document.activeElement?.className ?? null,
      raf,
    };
  });
  return Promise.race([
    health,
    new Promise<string>((done) =>
      setTimeout(() => done("the page did not answer in 5 s"), 5000),
    ),
  ]).catch((e) => `no health: ${(e as Error).message}`);
}

/** How long a step that waits on the page's frames may take. */
const STEP_MS = 20_000;
/**
 * A wait inside the page that needs it to keep drawing (an animation's
 * end, a frame or two), with a time limit and a name. On its own, such a
 * wait never ends on a page that has stopped getting frames: the test then
 * runs into the suite's 90 s without a word on where it stood (main's full
 * run 50556324668, 20 Dec 2026). Now it fails saying which step, and what
 * the Plaza was doing.
 */
async function step<T>(page: Page, name: string, wait: Promise<T>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<"late">((done) => {
    timer = setTimeout(() => done("late"), STEP_MS);
  });
  // The wait may still fail once the test has moved on: not twice.
  wait.catch(() => {});
  try {
    const got = await Promise.race([wait, late]);
    if (got !== "late") return got as T;
  } finally {
    clearTimeout(timer);
  }
  throw new Error(
    `${name}: the page did not answer in ${STEP_MS / 1000} s: ${JSON.stringify(await plazaHealth(page))}`,
  );
}
async function toPond(page: Page, errors: string[] = []) {
  // The fish bite only when a test says (__plazaBiteNow): the server's
  // random 2-6 s would race a slow machine's looks at the phase.
  await page.evaluate(() => {
    const w = window as any;
    w.__plazaBiteAfter = 600_000;
    // ... and, once bitten, waits for the tap (see "left alone" below).
    w.__plazaBiteHold = true;
  });
  // The Plaza drawing first. On CI's software renderer, a cold Plaza gets
  // a frame only every few seconds at first (main's run on c056869, #389:
  // 4 frames in the whole 10 s wait), and the prompt shows only on a frame
  // after the move. A few frames say it is going; more cost CI seconds a
  // call (30 doubled the keyboard test to 84 s of its 90).
  const frames = () =>
    page.evaluate(() => (window as any).__plaza.health().frames.stepped[0]);
  const from = await frames();
  await expect
    .poll(frames, {
      timeout: 45_000,
      message: "the Plaza never drew 5 more frames before the move",
    })
    .toBeGreaterThanOrEqual(from + 5);
  await page.evaluate(
    ([x, y]) => (window as any).__plazaPosition(x, y),
    [SPOT.x, SPOT.y],
  );
  try {
    await expect(page.locator("#pz-interact")).toBeVisible({ timeout: 10_000 });
  } catch (e) {
    // It failed on CI runners only (#367, #379): say what the Plaza was
    // doing, so the next failure explains itself.
    const health = await plazaHealth(page);
    throw new Error(
      `the Fish prompt never showed at the spot (${SPOT.x}, ${SPOT.y}): ${JSON.stringify(health)}\npage errors: ${JSON.stringify(errors.slice(0, 5))}\n${(e as Error).message}`,
    );
  }
  await expect(page.locator("#pz-interact")).toContainText("Fish");
}
async function enter(page: Page) {
  await page.click("#pz-interact");
  await expect(page.locator("#pz-fishhud")).toBeVisible();
  await expect(act(page)).toHaveAttribute("data-kind", "cast");
}
async function cast(page: Page) {
  await act(page).click();
  await expect.poll(() => phase(page)).toBe("wait");
  await expect(act(page)).toHaveAttribute("data-kind", "reel");
}
/**
 * Land a hooked fish: hold the button while the needle is under the green
 * band's middle, let go above it, until the fight ends. Then "leap" (caught)
 * or "miss" (snapped, or it got away).
 */
async function fightIt(page: Page, key = false) {
  const b = await box(page, "#pz-fish-act");
  if (!key) await page.mouse.move((b.l + b.r) / 2, (b.t + b.b) / 2);
  let down = false;
  // The game ends a fight itself, after 25 s at most (PLAZA_FIGHT.maxTicks).
  // By the clock, not by a number of looks: 800 quick ones ended before a
  // long fight did. One still going at a minute says so.
  const until = Date.now() + 60_000;
  for (let looks = 0; ; looks++) {
    const m = await mode(page);
    if (m.phase !== "fight") break;
    if (Date.now() > until)
      throw new Error(
        `the fight was still going after 60 s (${looks} looks): ${JSON.stringify(m.fight)} ${JSON.stringify(await plazaHealth(page))}`,
      );
    const f = m.fight;
    if (f?.result === "going") {
      const want = f.tension < (f.lo + f.hi) / 2;
      if (want !== down) {
        down = want;
        if (key) await (want ? page.keyboard.down(" ") : page.keyboard.up(" "));
        else await (want ? page.mouse.down() : page.mouse.up());
      }
    }
    await page.waitForTimeout(25);
  }
  if (down) await (key ? page.keyboard.up(" ") : page.mouse.up());
  return (await mode(page)).phase;
}
const box = (page: Page, s: string) =>
  page.evaluate((s) => {
    const r = document.querySelector(s)!.getBoundingClientRect();
    return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width };
  }, s);

for (const size of [
  { width: 667, height: 375, inset: null },
  { width: 852, height: 393, inset: ISLAND },
]) {
  const name = `${size.width}x${size.height}${size.inset ? "-island" : ""}`;
  test(`fishing mode on a phone (${name}): in close, cast, bite, catch, the Fish book, leave`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openPlaza(page);
      if (size.inset) await setInsets(page, size.inset);
      await toPond(page, errors);
      // At the dock: a round Fish button, not the long pill.
      // Dash's size, on Dash's line, the same gap as Dash to Jump; it pops in.
      expect(
        await page
          .locator("#pz-interact")
          .evaluate((el) => getComputedStyle(el).animationName),
      ).toBe("pz-fish-pop");
      await step(
        page,
        "the Fish button's pop to end",
        page
          .locator("#pz-interact")
          .evaluate((el) =>
            Promise.all(el.getAnimations().map((a) => a.finished)),
          ),
      );
      const fishBtn = await box(page, "#pz-interact");
      const dash = await box(page, "#pz-dash");
      const jump = await box(page, "#pz-jump");
      expect(Math.abs(fishBtn.w - dash.w)).toBeLessThanOrEqual(1);
      expect(Math.abs(fishBtn.b - dash.b)).toBeLessThanOrEqual(1);
      expect(
        Math.abs(dash.l - fishBtn.r - (jump.l - dash.r)),
      ).toBeLessThanOrEqual(1);
      await snap(page, info, `fishing-dock-${name}`);
      // The usual camera's width (in Plaza units), to come back to.
      await page.waitForTimeout(600);
      const usual = await page.evaluate(() => {
        const v = (window as any).__plaza.fishingMode.view;
        return v.x1 - v.x0;
      });
      await enter(page);
      // The walking controls step aside; the camera comes in close.
      for (const s of [".pz-joy", ".pz-actions", ".pz-left", "#pz-quests"])
        await expect(page.locator(s)).toBeHidden();
      // The camera frames the angler and the whole pond.
      await expect
        .poll(async () => {
          const v = (await mode(page)).view;
          return (
            v.x0 <= SPOT.x - 30 &&
            v.x1 >= PLAZA_POND.x + PLAZA_POND.rx &&
            v.y0 <= PLAZA_POND.y - PLAZA_POND.ry &&
            v.y1 >= PLAZA_POND.y + PLAZA_POND.ry
          );
        })
        .toBe(true);
      // Centred on the screen: the angler's left edge to the pond's far rim
      // sits in the middle, a touch to the right, never to the left (once
      // the camera has eased there).
      await expect
        .poll(async () => {
          const v = (await mode(page)).view,
            toX = (x: number) => ((x - v.x0) / (v.x1 - v.x0)) * size.width,
            mid =
              (toX(SPOT.x - 40) + toX(PLAZA_POND.x + PLAZA_POND.rx + 15)) / 2;
          return mid >= size.width / 2 && mid <= size.width / 2 + 30;
        })
        .toBe(true);
      // The screen changes size mid-fishing (a phone turning, a toolbar
      // going): the frame still holds the whole pond.
      await page.setViewportSize({
        width: size.width - 80,
        height: size.height,
      });
      await expect
        .poll(async () => {
          const v = (await mode(page)).view;
          return (
            v.x0 <= SPOT.x - 30 &&
            v.x1 >= PLAZA_POND.x + PLAZA_POND.rx &&
            v.y0 <= PLAZA_POND.y - PLAZA_POND.ry &&
            v.y1 >= PLAZA_POND.y + PLAZA_POND.ry
          );
        })
        .toBe(true);
      await page.setViewportSize({ width: size.width, height: size.height });
      // Today's count is a round tile beside Book, the same size.
      const today = await box(page, "#pz-fish-today"),
        bookBtn = await box(page, "#pz-fish-book2");
      expect(Math.abs(today.w - bookBtn.w)).toBeLessThanOrEqual(1);
      expect(Math.abs(today.t - bookBtn.t)).toBeLessThanOrEqual(1);
      expect(today.r).toBeLessThan(bookBtn.l);
      // Their words sit on one line ("today" level with "Book"), and the
      // widest count, 30/30, stays inside the circle with room to spare.
      const fit = await page.evaluate(() => {
        const t = document.querySelector("#pz-fish-today")!;
        const was = t.innerHTML;
        t.innerHTML = `<b>30<i>/30</i></b><small>today</small>`;
        const tr = t.getBoundingClientRect(),
          b = t.querySelector("b")!,
          range = document.createRange();
        range.selectNodeContents(b);
        const g = range.getBoundingClientRect(),
          r = tr.width / 2 - 1,
          // The circle's width at the count's middle line.
          dy = g.top + g.height / 2 - (tr.top + tr.height / 2),
          chord = 2 * Math.sqrt(r * r - dy * dy),
          labels = [
            t.querySelector("small")!.getBoundingClientRect().top,
            document
              .querySelector("#pz-fish-book2 small")!
              .getBoundingClientRect().top,
          ];
        t.innerHTML = was;
        return { width: g.width, chord, labels };
      });
      expect(Math.abs(fit.labels[0] - fit.labels[1])).toBeLessThanOrEqual(0.5);
      expect(fit.width + 8).toBeLessThanOrEqual(fit.chord);
      // Leave is red, told apart from fishing's blue buttons: the one red
      // every way out in the game is (themes/poster/leave.css).
      expect(
        await page.locator("#pz-fish-exit").evaluate((el) => {
          const s = getComputedStyle(el);
          return [s.backgroundImage, s.backgroundColor, s.color];
        }),
      ).toEqual(["none", "rgb(224, 20, 58)", "rgb(255, 255, 255)"]);
      await snap(page, info, `fishing-mode-${name}`);
      await cast(page);
      await snap(page, info, `fishing-wait-${name}`);
      // While the line is out the ducks keep their bodies (a little above
      // their feet) well off the line and the bobber, so neither is ever
      // drawn across a duck: each duck is turned all the way round its path.
      // Two ducks, and they never swim over each other either.
      expect(
        await page.evaluate(() => (window as any).__plaza.ducks().length),
      ).toBe(2);
      for (let k = 0; k < 24; k++) {
        const [near, apart] = await step(
          page,
          `two frames with the lead duck at ${k}/24 of its path`,
          page.evaluate(async (k) => {
            const p = (window as any).__plaza,
              L = p.lineZone;
            // The lead duck's place on its path (the other keeps half a turn
            // behind it).
            p.ducks()[0].a = (k / 24) * Math.PI * 2;
            await new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            );
            const [a, b] = p.ducks();
            return [
              Math.min(
                ...p.ducks().map((d: { x: number; y: number }) => {
                  const bx = d.x,
                    by = d.y - 14,
                    vx = L.bx - L.ax,
                    vy = L.by - L.ay,
                    t = Math.max(
                      0,
                      Math.min(
                        1,
                        ((bx - L.ax) * vx + (by - L.ay) * vy) /
                          (vx * vx + vy * vy),
                      ),
                    );
                  return Math.hypot(bx - (L.ax + vx * t), by - (L.ay + vy * t));
                }),
              ),
              Math.hypot(a.x - b.x, (a.y - b.y) * 1.6),
            ];
          }, k),
        );
        expect(near, `duck path at ${k}/24`).toBeGreaterThan(60);
        expect(apart, `ducks apart at ${k}/24`).toBeGreaterThan(70);
      }
      // The server says it bit: tap at once (the window is about a second),
      // and the fight's close-up comes in. Land it (a fish that gets away
      // is a fair result, and so is a tap a slow machine sends after the
      // window: cast again, at most four times).
      // The catch brings a Void Shard (the database's word, sent with the
      // catch's progress while the fish is still in the air).
      await page.evaluate(() => {
        (window as any).__plazaPrize = {
          kind: "shard",
          amount: 1,
          champion: "voltkit",
        };
      });
      let landed = false,
        shot = false;
      for (let tries = 0; tries < 4 && !landed; tries++) {
        if (tries) {
          await expect.poll(() => phase(page)).toBe("idle");
          await page.waitForTimeout(PLAZA_FISHING.castGapMs);
          await cast(page);
        }
        await page.evaluate(() => (window as any).__plazaBiteNow());
        await expect.poll(() => phase(page), { intervals: [50] }).toBe("bite");
        // Forced: the gold button pulses, and Playwright waits for a still one.
        await act(page).click({ force: true });
        await expect
          .poll(() => phase(page), { intervals: [50] })
          .toMatch(/fight|miss|idle/);
        if ((await phase(page)) !== "fight") continue;
        await expect(act(page)).toHaveAttribute("data-kind", "fight");
        await expect(page.locator(".pz-fish-side")).toBeHidden();
        // Hold is held for seconds: a bigger target than Cast (84 px).
        expect((await box(page, "#pz-fish-act")).w).toBeGreaterThanOrEqual(100);
        if (!shot) {
          shot = true;
          await page.waitForTimeout(700);
          await snap(page, info, `fishing-fight-${name}`);
        }
        // Landed or not: the day's count says (a slow machine may only look
        // again once the leap is over).
        const end = await fightIt(page);
        landed =
          end === "leap" ||
          (await page
            .waitForFunction(
              () => (window as any).__plaza.progress?.fishToday >= 1,
              undefined,
              { timeout: 1500 },
            )
            .then(() => true)
            .catch(() => false));
      }
      expect(landed).toBe(true);
      await snap(page, info, `fishing-leap-${name}`);
      // The catch card: the fish in full, its name, rarity and coins.
      const card = page.locator("#pz-catch");
      await expect(card).toBeVisible();
      await expect(card).toContainText("First catch!");
      await expect(card).toContainText(/\+\d+ coins/);
      await expect(card.locator('.prize[data-kind="shard"]')).toHaveText(
        "+1 Void Shard!for Voltkit",
      );
      // The titles it earned are said once the card is gone, not over it.
      await expect(toast(page)).not.toContainText("New title");
      // The card keeps clear of the round button the next cast needs.
      const [c, a] = [
        await box(page, ".pz-catch-card"),
        await box(page, "#pz-fish-act"),
      ];
      expect(
        c.b <= a.t || c.r <= a.l || c.l >= a.r || c.t >= a.b,
        `the card ${JSON.stringify(c)} over the button ${JSON.stringify(a)}`,
      ).toBe(true);
      await expect(page.locator("#pz-feed")).toContainText("First catch:");
      await snap(page, info, `fishing-catch-${name}`);
      await expect(toast(page)).toContainText("New title: First Nibble");
      await expect(card).toBeHidden();
      await expect.poll(() => phase(page)).toBe("idle");
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__plaza.progress?.fishToday),
        )
        .toBe(1);
      await expect(page.locator("#pz-fish-today")).toContainText("1/30");
      await expect(page.locator(".pz-fish-side")).toBeVisible();
      // Fishing's buttons stay on screen and inside the safe area.
      for (const s of ["#pz-fish-act", "#pz-fish-exit", "#pz-fish-book2"]) {
        const b = await box(page, s);
        expect(b.l, s).toBeGreaterThanOrEqual(size.inset?.left ?? 0);
        expect(b.r, s).toBeLessThanOrEqual(
          size.width - (size.inset?.right ?? 0),
        );
        expect(b.b, s).toBeLessThanOrEqual(size.height);
      }

      // Another bite, left alone: the button turns gold and pulses, then
      // the server lets the fish go.
      await page.waitForTimeout(PLAZA_FISHING.castGapMs);
      await cast(page);
      await page.evaluate(() => {
        const w = window as any;
        w.__plazaBiteHold = false;
        w.__plazaBiteNow();
      });
      await expect.poll(() => phase(page), { intervals: [50] }).toBe("bite");
      // Read at once: the bite lasts about a second.
      const biting = await page.evaluate(() => [
        document.querySelector("#pz-fish-act")!.getAttribute("data-kind"),
        document.querySelector("#pz-fish-hint")!.textContent,
      ]);
      expect(biting[0]).toBe("bite");
      expect(biting[1]).toContain("biting");
      await snap(page, info, `fishing-bite-${name}`);
      await expect(page.locator("#pz-fish-hint")).toContainText("got away");
      await page.evaluate(() => ((window as any).__plazaBiteHold = true));

      // The Fish book, from fishing's own button: one caught, inside the
      // safe area, its list scrolling to the last fish.
      await page.click("#pz-fish-book2");
      const book = page.locator("#pz-fishbook");
      await expect(book).toBeVisible();
      await expect(page.locator('[data-ui-fishbook="fish"]')).toContainText(
        `1/${PLAZA_FISH.length}`,
      );
      await expect(page.locator(".pz-fish:not(.unknown)")).toHaveCount(1);
      await expect(page.locator(".pz-fish.unknown small.first")).toHaveCount(
        PLAZA_FISH.length - 1,
      );
      const panel = await box(page, ".pz-fishbook-panel");
      expect(panel.l).toBeGreaterThanOrEqual(size.inset?.left ?? 0);
      expect(panel.r).toBeLessThanOrEqual(
        size.width - (size.inset?.right ?? 0),
      );
      expect(panel.b).toBeLessThanOrEqual(
        size.height - (size.inset?.bottom ?? 0),
      );
      await snap(page, info, `fishbook-${name}`);
      const list = page.locator("#pz-fishbook-list");
      expect(await list.evaluate((el) => getComputedStyle(el).overflowY)).toBe(
        "auto",
      );
      await page.click('[data-fb="close"]');
      await expect(book).toBeHidden();

      // Leave: the walking controls and the usual camera come back.
      await page.click("#pz-fish-exit");
      await expect(page.locator("#pz-fishhud")).toBeHidden();
      await expect(page.locator(".pz-joy")).toBeVisible();
      await expect.poll(async () => (await mode(page)).fz).toBeLessThan(1.05);
      // ... at the usual zoom (on a phone too, where pinching is off).
      await expect
        .poll(async () => {
          const v = (await mode(page)).view;
          return Math.abs(v.x1 - v.x0 - usual) / usual;
        })
        .toBeLessThan(0.02);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

/**
 * The dock walk's record, for a failure on CI only (#1019, 6 Dec): it reached
 * the dock's end and 800 ms later the server's copy stood 20-60 px back
 * toward the bank, which no machine here reproduces. Each stick the server
 * took (its stamp, where it was placed, the lead), each rewind (the body
 * before and after), and every 100 ms both copies of you and how far the
 * browser's step clock trails the real one. Printed only when it fails.
 */
async function recordDockWalk(page: Page) {
  await page.evaluate(() => {
    const w = window as any,
      world = w.__plazaWorld,
      log: unknown[] = (w.__dockWalk = []),
      r = (n: number) => Math.round(n * 10) / 10,
      me = () => world.visitors.get("local"),
      t0 = Date.now();
    // The lead is a clock offset: printed as its change since the first stick.
    let lead0: number | null = null;
    const keep = (e: unknown) => {
      log.push(e);
      if (log.length > 400) log.shift();
    };
    const input = world.input.bind(world);
    world.input = (key: string, dx: unknown, dy: unknown, timing: any) => {
      const ok = input(key, dx, dy, timing),
        v = me(),
        q = v?.queue.at(-1);
      keep({
        k: "stick",
        ms: Date.now() - t0,
        // dx, dy: the stick; t: the browser's step clock; at: when the
        // server plays it; lead: its change since the walk began.
        dx,
        dy,
        t: timing?.t,
        at: q ? r(q.at - t0) : null,
        movedTo: world.movedTo === null ? null : r(world.movedTo - t0),
        lead: v?.lead == null ? null : r(v.lead - (lead0 ??= v.lead)),
      });
      return ok;
    };
    const rewind = world.rewind.bind(world);
    world.rewind = (v: any, m: any) => {
      const before = { x: r(v.body.x), y: r(v.body.y) };
      const ok = rewind(v, m);
      keep({
        k: "rewind",
        ms: Date.now() - t0,
        at: r(m.at - t0),
        movedTo: r(world.movedTo - t0),
        stick: [m.x, m.y],
        before,
        after: { x: r(v.body.x), y: r(v.body.y) },
      });
      return ok;
    };
    setInterval(() => {
      const b = world.bodyOf("local"),
        P = w.__plaza?.P;
      keep({
        k: "pos",
        ms: Date.now() - t0,
        server: { x: r(b.x), y: r(b.y) },
        browser: P ? { x: r(P.x), y: r(P.y) } : null,
      });
    }, 100);
  });
}
const dockWalkLog = (page: Page) =>
  page.evaluate(() =>
    ((window as any).__dockWalk ?? [])
      .map((e: unknown) => JSON.stringify(e))
      .join("\n"),
  );

/**
 * Fish from the bank: you walk out onto the dock, to its middle and not
 * past its end, on your screen and on the server, and stay there. With `longFrames`, the frame after each of the
 * walk's sticks near the end lasts 1.2 s, as on CI's renderer (#1026): the
 * stick was held through it by the browser and the server alike, so both
 * walked past the end, and the next stick, sized for a short frame, walked
 * them back off the dock (main: 4 of 6 runs). The walk now stamps its stop
 * ahead, for the moment it arrives (plaza-scene.ts, `arrive`).
 */
async function dockWalk(page: Page, info: TestInfo, longFrames: boolean) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = await openPlaza(page);
  await toPond(page, errors);
  await recordDockWalk(page);
  if (longFrames)
    await page.evaluate(({ x, y }) => {
      const w = window as any,
        raf = window.requestAnimationFrame.bind(window),
        emit = w.__emit;
      let hold = false,
        left = 3;
      w.__emit = (ev: string, data: any) => {
        const b = w.__plaza?.P;
        if (
          ev === "plaza-input" &&
          (data.dx || data.dy) &&
          b &&
          left > 0 &&
          Math.hypot(b.x - x, b.y - y) < 70
        ) {
          hold = true;
          left--;
        }
        return emit(ev, data);
      };
      w.requestAnimationFrame = (cb: FrameRequestCallback) =>
        raf(() => {
          if (hold) {
            hold = false;
            const until = performance.now() + 1200;
            while (performance.now() < until);
          }
          cb(performance.now());
        });
    }, PLAZA_DOCK.stand);
  // Pressed from the bank, a little way from the dock.
  await enter(page);
  const local = () =>
    page.evaluate(() => {
      const b = (window as any).__plazaWorld.bodyOf("local");
      return { x: b.x, y: b.y };
    });
  const S = PLAZA_DOCK.stand,
    W = PLAZA_DOCK.walk,
    P = PLAZA_POND;
  // The server (the harness's real PlazaWorld) walks you out too: onto the
  // dock's planks, at its middle or past it, over the water. Not to the pixel: on a
  // runner drawing a frame or two a second, one long frame carries you past
  // the stand to the planks' far corner (main, 22 Nov: 18.7 px from the
  // stand, at x1/y1). The harness's server ticks in the page, behind those
  // frames; it catches up on the time they held it (harness/plaza-ticks.ts),
  // or it lost a second of the walk, the browser was pulled back, and a late
  // input's rewind then walked it on off the dock (#941, 5 Dec).
  const onDockEnd = (at: { x: number; y: number }) =>
    at.x >= S.x - 12 &&
    at.x <= W.x1 + 0.5 &&
    at.y >= W.y0 - 0.5 &&
    at.y <= W.y1 + 0.5 &&
    ((at.x - P.x) / P.rx) ** 2 + ((at.y - P.y) / P.ry) ** 2 < 1;
  try {
    await expect.poll(async () => onDockEnd(await local())).toBe(true);
  } catch (e) {
    // It failed on CI runners only (4 Dec): where you were, as drawn and
    // on the server, and how the frames went.
    const health = await page.evaluate(() => (window as any).__plaza.health());
    throw new Error(
      `never out on the dock: server ${JSON.stringify(await local())}, ${JSON.stringify(health)}\n${(e as Error).message}`,
    );
  }
  // And it stays there (you're not walking on past it).
  await page.waitForTimeout(800);
  const after = await local();
  expect(
    onDockEnd(after),
    `server at ${JSON.stringify(after)}\n${await dockWalkLog(page)}`,
  ).toBe(true);
  // Still fishing, and the cast works from the dock.
  await expect(page.locator("#pz-fishhud")).toBeVisible();
  await cast(page);
  if (!longFrames) await snap(page, info, "fishing-on-the-dock");
  expect(errors).toEqual([]);
}

test("Fish walks you out onto the dock, facing the water, and the line goes out near the pond's middle", async ({
  page,
}, info) => dockWalk(page, info, false));

// The rod is in the angler's paw, so it points where they face. Whoever came
// to the spot walking left was turned to the water for one frame only, then
// fished with the rod over the bank (26 Dec).
test("an angler who came walking left still faces the water", async ({
  page,
}) => {
  await openPlaza(page);
  const { stand, walk } = PLAZA_DOCK;
  await page.evaluate(({ x, y }) => (window as any).__plazaPosition(x, y), {
    x: walk.x1,
    y: stand.y,
  });
  const fish = page.locator("#pz-interact");
  await expect(fish).toHaveAttribute("data-id", "fish");
  // Pressed in the page, so no frame of the short walk goes unseen.
  const faces = await fish.evaluate(async (button: HTMLElement, { x }) => {
    const { P } = (window as any).__plaza,
      seen: number[] = [],
      until = performance.now() + 15_000;
    button.click();
    let still = 0;
    while (still < 20 && performance.now() < until) {
      await new Promise(requestAnimationFrame);
      seen.push(P.look.face);
      still = Math.abs(P.x - x) < 8 && Math.abs(P.vx) < 1 ? still + 1 : 0;
    }
    return { walked: seen.includes(-1), still, end: seen.at(-1) };
  }, stand);
  expect(faces).toEqual({ walked: true, still: 20, end: 1 });
});

test("the dock walk stops on the dock through a long frame as it arrives", async ({
  page,
}, info) => dockWalk(page, info, true));

test("on a keyboard: E enters and casts, a tap before the bite loses the fish, Esc leaves, and a line left out comes in", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors = await openPlaza(page);
  await toPond(page, errors);
  await page.keyboard.press("e");
  await expect(page.locator("#pz-fishhud")).toBeVisible();
  await page.keyboard.press("e");
  await expect.poll(() => phase(page)).toBe("wait");
  // A nibble is not a bite: reeling now loses the fish.
  await page.keyboard.press("e");
  await expect(page.locator("#pz-fish-hint")).toContainText("Too soon");
  await expect.poll(() => phase(page)).toBe("idle");
  // Leaving with the line out reels it in on the server too.
  await page.waitForTimeout(PLAZA_FISHING.castGapMs + 100);
  await page.keyboard.press("e");
  await expect.poll(() => phase(page)).toBe("wait");
  await page.keyboard.press("Escape");
  await expect(page.locator("#pz-fishhud")).toBeHidden();
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).__plazaWorld.lineOf("local")),
    )
    .toBeNull();
  // Moved off the dock while fishing (the server's word): out of the mode.
  await toPond(page, errors);
  await page.keyboard.press("e");
  await page.waitForTimeout(PLAZA_FISHING.castGapMs);
  await page.keyboard.press("e");
  await expect.poll(() => phase(page)).toBe("wait");
  await page.evaluate(
    ([x, y]) => (window as any).__plazaPosition(x, y),
    [SPOT.x - 400, SPOT.y - 200],
  );
  await expect(toast(page)).toContainText("walked away");
  await expect(page.locator("#pz-fishhud")).toBeHidden();
  // A fight on the keyboard: Space held reels, let go gives line.
  await toPond(page, errors);
  await page.keyboard.press("e");
  await page.waitForTimeout(PLAZA_FISHING.castGapMs);
  await page.keyboard.press("e");
  await expect.poll(() => phase(page)).toBe("wait");
  await page.evaluate(() => (window as any).__plazaBiteNow());
  await expect.poll(() => phase(page), { intervals: [50] }).toBe("bite");
  await page.keyboard.press("e");
  // Hooked (or, on a slow machine, a tap after the window: missed).
  await expect
    .poll(() => phase(page), { intervals: [50] })
    .toMatch(/fight|miss|idle/);
  expect(["leap", "miss", "idle"]).toContain(await fightIt(page, true));
  await page.keyboard.press("Escape");
  await expect(page.locator("#pz-fishhud")).toBeHidden();
  // The first pond's fish all caught: the server's progress brings the
  // title, and the book has it to wear.
  await page.evaluate(
    (ids) => {
      const w = window as any;
      const p = structuredClone(w.__plazaProgress);
      p.fishBook = Object.fromEntries(ids.map((id: string) => [id, 1]));
      p.fishTitle = true;
      p.fishTitles = ["Master Angler"];
      w.__sock.fire("plaza-progress", p);
    },
    PLAZA_FISH.filter((f) => !f.since).map((f) => f.id),
  );
  await expect(toast(page)).toContainText("New title: Master Angler!");
  // The map no longer has a Fish book button (fishing has its own); B
  // still opens it.
  await page.click("#pz-map-btn");
  await expect(page.locator("#pz-map-book")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator("#pz-map")).toBeHidden();
  await page.locator(".plaza-layer").focus();
  await page.keyboard.press("b");
  await page.click('[data-ui-fishbook="titles"]');
  await expect(page.locator('[data-title="first-pond"]')).toHaveClass(/held/);
  await page.keyboard.press("Escape");
  await expect(page.locator("#pz-fishbook")).toBeHidden();
  expect(errors).toEqual([]);
});

// The fight steps at the server's pace, and the server lets a hooked fish
// go after PLAZA_FIGHT.maxTicks of real time. The fight used to step by the
// frame's capped 0.05 s, so under 20 fps it ran slow: at 5 fps a fight took
// four times as long as on the server, and a long one timed out while the
// player was still reeling. Here frames come every 0.5 s (a starved phone,
// or CI's software renderer), and the fight's clock keeps up with real time.
test("at a frame every 0.5 s the fight keeps to real time", async ({
  page,
}) => {
  test.setTimeout(120_000);
  // Animation frames held to one every 0.5 s once __slowFrames is set; the
  // Plaza server in the page runs on timers, as usual.
  await page.addInitScript(() => {
    const w = window as any,
      raf = window.requestAnimationFrame.bind(window);
    let queue: FrameRequestCallback[] = [],
      next = 0;
    window.requestAnimationFrame = (cb) => {
      if (!w.__slowFrames) return raf(cb);
      queue.push(cb);
      return 0;
    };
    setInterval(() => {
      if (!w.__slowFrames || !queue.length || performance.now() < next) return;
      next = performance.now() + 500;
      const due = queue;
      queue = [];
      raf((t) => {
        due.forEach((cb) => cb(t));
        // The fight's clock as this frame left it, at this frame's time.
        const fight = w.__plaza?.fishingMode?.fight;
        if (w.__fightFrames && fight)
          w.__fightFrames.push({ at: t / 1000, t: fight.t });
      });
    }, 5);
  });
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors = await openPlaza(page);
  await toPond(page, errors);
  // On a keyboard, as its own test does: E enters, casts and reels.
  await page.keyboard.press("e");
  await expect(page.locator("#pz-fishhud")).toBeVisible();
  await page.waitForTimeout(PLAZA_FISHING.castGapMs);
  await page.keyboard.press("e");
  await expect.poll(() => phase(page)).toBe("wait");
  await page.evaluate(() => (window as any).__plazaBiteNow());
  await expect.poll(() => phase(page), { intervals: [50] }).toBe("bite");
  // Frames slow from before the hook, so the whole fight is watched: left
  // slack, the fish swims off at about 1.9 s of its clock, and a CI runner
  // could spend most of that between the hook and a later switch (judged
  // on 0.72 s, 29 Nov, #769).
  // The fight is judged on its clock, not on the fish: a fish left slack
  // gets away at about 1.9 s of that clock, and on a busy runner the first
  // slowed frame came 0.9 s or more into the fight, leaving under 1 s to
  // judge (#1276's shard 28: 0.63 s, then 1.0 s). Held, a fight that is
  // over waits to land, its clock still running, until the test has judged.
  await page.evaluate(() => {
    const w = window as any;
    w.__plaza.holdFishLanding(true);
    w.__fightFrames = [];
    w.__slowFrames = true;
  });
  await page.keyboard.press("e");
  await expect.poll(() => phase(page), { intervals: [50] }).toBe("fight");
  // The fight's own clock (seconds since hooked) against each slow frame's
  // time, as the frame left it. Read when the test looked instead, the clock
  // was up to a frame behind plus however late CI drew that frame (failed
  // on CI by 0.2-0.3 s with the game on time, #398 and #402).
  // The frames the Plaza stepped (its clock moved): a frame it skipped (its
  // frame cap, a busy machine) leaves the clock where it was, and the next
  // step makes up that time.
  type Frame = { at: number; t: number };
  const stepped = (logged: Frame[]) =>
    logged.filter((f, i) => i === 0 || f.t !== logged[i - 1].t);
  // Each step moves the clock by the real time since the last one (moveDt),
  // up to 1 s: a gap longer than that (a busy machine; frames 1.1-1.6 s apart
  // were seen locally) gives 1 s, on purpose.
  const realOf = (frames: Frame[]) => {
    let real = 0;
    for (let i = 1; i < frames.length; i++)
      real += Math.min(1, frames[i].at - frames[i - 1].at);
    return real;
  };
  // Watch until the stepped frames cover 1.5 s, or the fight is over. A
  // fixed 3 s was too short on a starved CI runner, which stepped only two
  // frames in it (judged on 1 s and 0.88 s, 29 Nov, #769).
  let frames: Frame[] = [],
    ended = "going";
  await expect
    .poll(
      async () => {
        const seen = await page.evaluate(() => {
          const w = window as any,
            fight = w.__plaza?.fishingMode?.fight;
          return { log: w.__fightFrames, on: !!fight, result: fight?.result };
        });
        ended = seen.on ? (seen.result ?? "going") : "landed";
        frames = stepped(seen.log);
        return realOf(frames) >= 1.5 || !seen.on;
      },
      { timeout: 30_000, intervals: [250] },
    )
    .toBe(true);
  // What a failure says: how the fight stood, and each stepped frame's
  // time and clock (s), so the next one explains itself.
  const said = () =>
    `fight ${ended}; frames (at, clock): ${frames
      .map((f) => `${f.at.toFixed(2)}, ${f.t.toFixed(2)}`)
      .join(" | ")}`;
  expect(
    frames.length,
    `the fight was on when frames slowed (${said()})`,
  ).toBeGreaterThan(1);
  let real = 0,
    clock = 0;
  for (let i = 1; i < frames.length; i++) {
    real += Math.min(1, frames[i].at - frames[i - 1].at);
    clock += frames[i].t - frames[i - 1].t;
  }
  expect(
    real,
    `the fight lasted long enough to judge (${said()})`,
  ).toBeGreaterThan(1);
  expect(clock, `the clock kept up (${said()})`).toBeGreaterThan(real - 0.1);
  expect(clock, `the clock didn't run ahead (${said()})`).toBeLessThan(
    real + 0.1,
  );
  await page.evaluate(() => {
    const w = window as any;
    w.__slowFrames = false;
    w.__plaza.holdFishLanding(false);
  });
  expect(errors).toEqual([]);
});

/**
 * Where the angler stands while fishing, as drawn: your gold ring (and the
 * champion over it, drawn centred on the same point) a little past the
 * middle of the dock's planks toward the water, on their middle line, not
 * off at its end (owner, 8 Dec: the champion stood well right of the dock's
 * middle; "đứng rìa cầu ok nhưng mà cho nó lên giữa xíu", then "cho ra mép
 * cầu 1 xíu nữa"). Measured on the canvas: the ring's gold pixels over the
 * deck, against the deck's own middle on screen.
 */
for (const size of [
  { width: 667, height: 375, inset: null },
  { width: 844, height: 390, inset: null },
  { width: 852, height: 393, inset: ISLAND },
  { width: 1280, height: 800, inset: null },
]) {
  const name = `${size.width}x${size.height}${size.inset ? "-island" : ""}`;
  test(`fishing (${name}): you stand a little past the middle of the dock`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    if (size.inset) await setInsets(page, size.inset);
    const errors = await openPlaza(page);
    await toPond(page, errors);
    await enter(page);
    const S = PLAZA_DOCK.stand;
    // Out on the dock, and the camera settled on fishing's frame.
    const me = () =>
      page.evaluate(() => {
        const p = (window as any).__plaza.P;
        return { x: p.x, y: p.y };
      });
    // Stopped on the dock (the walk's stop lands within a few px of the
    // stand, as the server's copy of the walk has it: dockWalk above).
    let was = { x: 0, y: 0 };
    await expect
      .poll(
        async () => {
          const p = await me(),
            still = Math.hypot(p.x - was.x, p.y - was.y) < 0.05;
          was = p;
          return (still && Math.hypot(p.x - S.x, p.y - S.y) < 4) || p;
        },
        { intervals: [300], timeout: 20_000 },
      )
      .toBe(true);
    let last = "";
    await expect
      .poll(
        async () => {
          const v = JSON.stringify(
            await page.evaluate(() => {
              const v = (window as any).__plaza.fishingMode.view;
              return [v.x0, v.y0, v.x1, v.y1].map((n: number) => n.toFixed(1));
            }),
          );
          const still = v === last;
          last = v;
          return still;
        },
        { intervals: [300], timeout: 15_000 },
      )
      .toBe(true);
    const D = PLAZA_DOCK;
    const at = await page.evaluate(
      ({ x0, x1, y0, y1 }) => {
        const w = window as any,
          v = w.__plaza.fishingMode.view,
          cv = document.getElementById("pz-cv") as HTMLCanvasElement,
          sx = cv.width / (v.x1 - v.x0),
          sy = cv.height / (v.y1 - v.y0),
          // The deck, and a little round it (a ring off the middle may
          // reach past its end).
          px0 = Math.max(0, Math.floor((x0 - 12 - v.x0) * sx)),
          px1 = Math.min(cv.width, Math.ceil((x1 + 12 - v.x0) * sx)),
          py0 = Math.max(0, Math.floor((y0 - 4 - v.y0) * sy)),
          py1 = Math.min(cv.height, Math.ceil((y1 + 12 - v.y0) * sy)),
          img = cv
            .getContext("2d")!
            .getImageData(px0, py0, px1 - px0, py1 - py0);
        let l = Infinity,
          r = -Infinity,
          b = -Infinity,
          n = 0;
        for (let y = 0; y < img.height; y++)
          for (let x = 0; x < img.width; x++) {
            const i = (y * img.width + x) * 4,
              [R, G, B] = [img.data[i], img.data[i + 1], img.data[i + 2]];
            // The ring's gold (#ffd65b), never the planks' browns.
            if (R > 235 && G > 185 && G < 235 && B < 140) {
              l = Math.min(l, x);
              r = Math.max(r, x);
              b = Math.max(b, y);
              n++;
            }
          }
        const toX = (px: number) => (px + px0) / sx + v.x0,
          toY = (py: number) => (py + py0) / sy + v.y0;
        return {
          n,
          ring: { x: (toX(l) + toX(r + 1)) / 2, bottom: toY(b + 1) },
          me: { x: w.__plaza.P.x, y: w.__plaza.P.y },
          character: w.__plaza.P.character as string,
        };
      },
      { x0: D.x0, x1: D.x1, y0: D.y0, y1: D.y1 },
    );
    await snap(page, info, `fishing-dock-stand-${name}`);
    expect(at.n, "the ring shows on the dock").toBeGreaterThan(20);
    const mid = { x: (D.x0 + D.x1) / 2, y: (D.y0 + D.y1) / 2 },
      // The spot the ring is drawn for: it lies on the champion's own ground.
      ringY = at.ring.bottom - 11 - 1.25 - plazaGround(at.character).drop;
    // Drawn where the feet are, whoever the champion (drawBody centres the
    // ring, the shadow and the art on them)...
    expect(Math.abs(at.ring.x - at.me.x), JSON.stringify(at)).toBeLessThan(1.5);
    expect(Math.abs(ringY - at.me.y), JSON.stringify(at)).toBeLessThan(1.5);
    // ... and those a little past the deck's middle toward the water (the
    // stand is 9 px past it), give or take where the walk stopped: never
    // back at 19 px, where it stood before, nor at the very middle. On the
    // deck's middle line (it was 10 px toward the near edge). The ring is
    // 29 by 11 round the feet (plaza-scene.ts drawBody), drawn 2.5 px thick:
    // its middle, across and from its lowest edge.
    const past = at.ring.x - mid.x,
      why = `ring drawn at x ${at.ring.x.toFixed(1)}, the dock's middle ${mid.x} (${JSON.stringify(at)})`;
    expect(past, why).toBeGreaterThan(3);
    expect(past, why).toBeLessThan(15);
    expect(
      Math.abs(ringY - mid.y),
      `ring drawn with its middle at y ${ringY.toFixed(1)}, the deck's middle ${mid.y} (${JSON.stringify(at)})`,
    ).toBeLessThan(5);
    expect(errors).toEqual([]);
  });
}
