import { expect, test, type Page } from "@playwright/test";
import { openPlaza } from "./helpers";

/*
 * What the Plaza keeps instead of drawing afresh 60 times a second (a phone
 * ran hot there, 24 Dec; docs/network-performance.md, "Heat"): the enlarged
 * ground while the camera rests (still-ground.ts), and the shrunk pictures
 * Chromium would blend again for every draw (kept-shrinks.ts). Each is
 * counted, so the work can't creep back, and compared with what it replaces.
 */
const PLAZA = "/apps/client/src/plaza";
const root = process.cwd();

/** Count, by frame, what the live canvas asks of the browser. */
const countDraws = (page: Page) =>
  page.addInitScript(() => {
    const w = window as any,
      proto = CanvasRenderingContext2D.prototype as any,
      real = proto.drawImage;
    w.__asked = { ground: 0, shrunk: 0 };
    proto.drawImage = function (...a: any[]) {
      if (this.canvas.id === "pz-cv") {
        const m = this.getTransform(),
          [from, to] =
            a.length === 9 ? [a[3], a[7]] : [a[0].width, a[3] ?? a[0].width],
          scale = (Math.hypot(m.a, m.b) * to) / from;
        if (a[0].width >= 3000) w.__asked.ground++;
        else if (scale < 0.7 && this.imageSmoothingQuality !== "low")
          w.__asked.shrunk++;
      }
      return real.apply(this, a);
    };
  });

/**
 * Stand at a place, there as well as on the server that moves you: until you
 * are, the camera still rests where you were, and looks as if it had come.
 */
const standAt = async (page: Page, x: number, y: number) => {
  await page.evaluate(([x, y]) => (window as any).__plazaPosition(x, y), [
    x,
    y,
  ] as const);
  await page.waitForFunction(
    ([x, y]) => {
      const you = (window as any).__plaza.P;
      return Math.hypot(you.x - x, you.y - y) < 1;
    },
    [x, y] as const,
  );
};

/**
 * Auto measures this machine for real, and a slow one (CI draws a few frames
 * a second) steps down within half a minute, before a test has looked at the
 * sharp canvas. From here Auto finds the device slow when the test says so:
 * `__autoFindsSlow = true`.
 */
const autoWaitsForTheTest = (page: Page) =>
  page.evaluate(async () => {
    const served = performance
      .getEntriesByType("resource")
      .map((e) => e.name)
      .find((name) => name.includes("/graphics-quality.ts"))!;
    const { FrameRateProbe } = await import(served);
    FrameRateProbe.prototype.frame = function () {
      if (!(window as any).__autoFindsSlow) return;
      this.lastFps = 20;
      return "low";
    };
  });

/** What was asked for a frame, over the next `frames` drawn. */
const askedOver = (page: Page, frames: number) =>
  page.evaluate(async (frames) => {
    const w = window as any,
      drawn = () => w.__plaza.health().frames.drawn[0] as number;
    const from = drawn();
    w.__asked = { ground: 0, shrunk: 0 };
    while (drawn() < from + frames)
      await new Promise((r) => requestAnimationFrame(r));
    const n = drawn() - from;
    return { ground: w.__asked.ground / n, shrunk: w.__asked.shrunk / n };
  }, frames);

for (const graphics of ["high", "low"])
  test(`standing still at ${graphics}, the Plaza draws from what it kept`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.addInitScript(
      (g) => localStorage.setItem("ea-graphics", g),
      graphics,
    );
    await countDraws(page);
    const errors = await openPlaza(page);
    await standAt(page, 1350, 1100);
    // The camera comes to rest and stays: the ground is no longer enlarged.
    await expect
      .poll(async () => (await askedOver(page, 5)).ground, { timeout: 60_000 })
      .toBe(0);
    // One shrunk picture is made a frame, so a page that draws few frames is
    // still at it when the camera rests: it has these many frames, not a time.
    let still = await askedOver(page, 10);
    for (let seen = 10; still.shrunk >= 20 && seen < 120; seen += 10)
      still = await askedOver(page, 10);
    expect(still.ground).toBe(0);
    // Pictures left to the browser to shrink: the few that may be painted
    // again (hurdles, the board, shadows), not each tree and bird (60 to 75
    // a frame at Low before).
    expect(still.shrunk).toBeLessThan(20);
    // Walking, the ground moves with you in every frame.
    await page.keyboard.down("a");
    await expect
      .poll(async () => (await askedOver(page, 5)).ground, { timeout: 60_000 })
      .toBe(1);
    await page.keyboard.up("a");
    expect(errors).toEqual([]);
    await context.close();
  });

test("the kept ground follows the screen's size and Auto's level, and goes with a hidden page", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript(() => ((window as any).__graphicsAuto = true));
  await countDraws(page);
  await openPlaza(page);
  await autoWaitsForTheTest(page);
  await standAt(page, 1350, 1100);
  const rested = () =>
    expect
      .poll(async () => (await askedOver(page, 5)).ground, { timeout: 60_000 })
      .toBe(0);
  /** The screen's darkest and clearest corner: ground reaches all four. */
  const corners = () =>
    page.evaluate(() => {
      const cv = document.getElementById("pz-cv") as HTMLCanvasElement,
        g = cv.getContext("2d")!;
      return [
        [2, 2],
        [cv.width - 3, 2],
        [2, cv.height - 3],
        [cv.width - 3, cv.height - 3],
      ].map(([x, y]) => {
        const [r, gr, b, a] = g.getImageData(x, y, 1, 1).data;
        return a === 255 ? r + gr + b : 0;
      });
    });
  await rested();
  await page.setViewportSize({ width: 932, height: 430 });
  await rested();
  expect(Math.min(...(await corners()))).toBeGreaterThan(30);
  // Hidden: what was kept is let go, then made again for whoever is back.
  const again = await page.evaluate(async () => {
    const w = window as any,
      say = (hidden: boolean) => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          get: () => hidden,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      };
    say(true);
    say(false);
    w.__asked = { ground: 0, shrunk: 0 };
    const from = w.__plaza.health().frames.drawn[0];
    while (w.__plaza.health().frames.drawn[0] < from + 3)
      await new Promise((r) => requestAnimationFrame(r));
    return w.__asked.ground as number;
  });
  expect(again).toBeGreaterThan(0);
  await rested();
  expect(Math.min(...(await corners()))).toBeGreaterThan(30);
  // Auto finds the device slow: a softer canvas, then Low, while you stand.
  const wide = () =>
    page.evaluate(
      () => (document.getElementById("pz-cv") as HTMLCanvasElement).width,
    );
  const sharp = await wide();
  expect(sharp, "Auto stepped down before the test asked").toBe(2 * 932);
  await page.evaluate(() => ((window as any).__autoFindsSlow = true));
  await expect(page.locator(".plaza-layer")).toHaveAttribute(
    "data-graphics",
    "low",
  );
  expect(await wide()).toBeLessThan(sharp);
  await rested();
  expect(Math.min(...(await corners()))).toBeGreaterThan(30);
  await context.close();
});

test("the kept pictures look as the browser's own", async ({ page }) => {
  await openPlaza(page);
  const seen = await page.evaluate(
    async ([root, dir]) => {
      const load = (f: string) => import(`/@fs${root}${dir}/${f}`);
      const { KeptShrinks, drawFromKept } = await load("kept-shrinks.ts"),
        { StillGround, RESTING_FRAMES } = await load("still-ground.ts");
      const W = 1200,
        H = 500;
      const canvas = (w: number, h: number) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c.getContext("2d")!;
      };
      /** A busy drawing with outlines, clear parts and half-clear ones. */
      const drawing = (w: number, h: number, marks: number) => {
        const g = canvas(w, h);
        g.strokeStyle = "#0b1020";
        g.lineWidth = 3;
        for (let k = 0; k < marks; k++) {
          g.fillStyle = `hsla(${k * 50} 80% ${30 + (k % 40)}% / ${k % 3 ? 1 : 0.6})`;
          g.beginPath();
          g.ellipse((k * 331) % w, (k * 173) % h, 14, 6, k, 0, 7);
          g.fill();
          g.stroke();
        }
        return g.canvas;
      };
      const apart = (
        a: CanvasRenderingContext2D,
        b: CanvasRenderingContext2D,
      ) => {
        const [p, q] = [a, b].map((g) => g.getImageData(0, 0, W, H).data);
        let max = 0,
          sum = 0;
        for (let i = 0; i < p.length; i++) {
          const d = Math.abs(p[i] - q[i]);
          max = Math.max(max, d);
          sum += d;
        }
        return { max, mean: sum / p.length };
      };
      const grass = (g: CanvasRenderingContext2D) => {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = "#4a7a3a";
        g.fillRect(0, 0, W, H);
        g.imageSmoothingQuality = "high";
      };
      const sprites = Array.from({ length: 12 }, (_, i) =>
        drawing([72, 126, 180][i % 3], [144, 60, 164][i % 3], 24),
      );
      /** At each scale, from copies made for `madeAt` times that. */
      const comparedAt = (madeAt: number) => {
        const shrunk: Record<string, { max: number; mean: number }> = {};
        for (const scale of [0.67, 0.56, 0.5, 0.43, 0.34, 0.27]) {
          const [own, ours] = [canvas(W, H), canvas(W, H)],
            kept = new KeptShrinks();
          drawFromKept(ours, kept, () => true);
          // (One is made a frame.)
          for (const s of sprites) {
            kept.nextFrame(0);
            kept.at(s, scale * madeAt);
          }
          for (const g of [own, ours]) {
            grass(g);
            sprites.forEach((s, i) =>
              g.drawImage(
                s,
                10.3 + (i % 6) * 190,
                12.7 + Math.floor(i / 6) * 220,
                s.width * scale,
                s.height * scale,
              ),
            );
          }
          shrunk[scale] = apart(own, ours);
        }
        return shrunk;
      };
      const land = drawing(2000, 1200, 6000),
        [own, ours] = [canvas(W, H), canvas(W, H)],
        paint = (g: CanvasRenderingContext2D) => g.drawImage(land, 0, 0),
        still = new StillGround();
      for (const [g, frames] of [
        [own, 1],
        [ours, RESTING_FRAMES + 3],
      ] as const)
        for (let i = 0; i < frames; i++) {
          grass(g);
          g.setTransform(1.6, 0, 0, 1.6, -333.37, -100.81);
          if (g === own) paint(g);
          else still.draw(g, paint);
        }
      return {
        shrunk: comparedAt(1),
        moving: [comparedAt(0.88), comparedAt(1.14)],
        ground: apart(own, ours),
      };
    },
    [root, PLAZA] as const,
  );
  console.log(JSON.stringify(seen));
  expect(seen.ground.max).toBeLessThanOrEqual(2);
  for (const [scale, { max, mean }] of Object.entries(seen.shrunk)) {
    expect(max, `the furthest pixel at x${scale}`).toBeLessThanOrEqual(40);
    expect(mean, `on average at x${scale}`).toBeLessThan(0.06);
  }
  // While a body moves: a copy made for a size near by.
  for (const near of seen.moving)
    for (const [scale, { max, mean }] of Object.entries(near)) {
      expect(max, `moving, the furthest at x${scale}`).toBeLessThanOrEqual(45);
      expect(mean, `moving, on average at x${scale}`).toBeLessThan(0.12);
    }
});
