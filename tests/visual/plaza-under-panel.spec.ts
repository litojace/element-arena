import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle } from "./helpers";
import { browserKeepsCanvasesInMemory } from "./memory-canvases";

// Two paintings are compared, one with fewer draws.
test.use(browserKeepsCanvasesInMemory);

/*
 * What lies wholly under the Plaza's open Shop isn't drawn
 * (plaza/under-panel.ts; a phone ran hot there, 24 Dec;
 * docs/network-performance.md, "Heat"): what shows is the picture the whole
 * scene would give, fewer draws are asked for, and nothing left undrawn is ever
 * seen, whatever the panel does.
 */
const SHOP = ".plaza-layer > .ui-panel-host > .fit-room:not([data-ui-leaving])";

async function openShop(page: Page) {
  await page.click("#account-coins");
  await expect(page.locator(SHOP)).toBeVisible();
  await settle(page);
}

/**
 * Watches every frame the browser paints: a colour of our own is laid on the
 * canvas under the resting panel, and must never be seen past a panel that is
 * whole and at rest. What is on the canvas after each paint is read there.
 */
const watchFrames = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      cv = document.getElementById("pz-cv") as HTMLCanvasElement,
      g = cv.getContext("2d")!;
    const seen = (w.__seen = { frames: 0, hid: 0, bare: [] as string[] });
    /** The panel at rest over the Plaza, in the canvas's pixels. */
    const cover = () => {
      const el = document.querySelector(
        ".plaza-layer > .ui-panel-host:not([data-ui-leaving], [data-ui-parked]) > .ui-panel",
      );
      if (!el || el.getAnimations().length) return null;
      const r = el.getBoundingClientRect(),
        on = cv.getBoundingClientRect(),
        k = cv.width / on.width;
      return {
        x0: Math.ceil((r.left - on.left) * k),
        y0: Math.ceil((r.top - on.top) * k),
        x1: Math.floor((r.right - on.left) * k),
        y1: Math.floor((r.bottom - on.top) * k),
      };
    };
    w.__afterPaint = () => {
      const { width, height } = cv,
        c = cover(),
        d = g.getImageData(0, 0, width, height).data;
      seen.frames++;
      let bare = 0,
        hid = 0,
        at = "";
      for (let y = 0; y < height; y += 2)
        for (let x = 0; x < width; x += 2) {
          const i = (y * width + x) * 4,
            undrawn =
              d[i + 3] === 0 ||
              (d[i] === 255 && d[i + 1] === 0 && d[i + 2] === 255);
          if (!undrawn) continue;
          hid++;
          if (c && x >= c.x0 && x < c.x1 && y >= c.y0 && y < c.y1) continue;
          bare++;
          at ||= `${x},${y}`;
        }
      if (hid) seen.hid++;
      if (bare)
        seen.bare.push(
          `${w.__doing}: ${bare} from ${at}, ${width}x${height}, panel ${JSON.stringify(c)}`,
        );
      if (c) {
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = 1;
        g.globalCompositeOperation = "source-over";
        g.fillStyle = "#ff00ff";
        // (Its outer pixels may be drawn with the scene round it.)
        g.fillRect(c.x0 + 3, c.y0 + 3, c.x1 - c.x0 - 6, c.y1 - c.y0 - 6);
        g.restore();
      }
      // What the test does next, right after a paint, as a tap would.
      const act = w.__act;
      w.__act = null;
      act?.();
    };
    const channel = new MessageChannel();
    let size = "";
    const now = () => `${innerWidth}x${innerHeight}`;
    // (A page resized between its paint and here is read after the next.)
    channel.port1.onmessage = () => size === now() && w.__afterPaint();
    const tick = () => {
      size = now();
      channel.port2.postMessage(0);
      w.__watching = requestAnimationFrame(tick);
    };
    tick();
  });

/**
 * The Plaza's next frame isn't due, as every other one on a 120 Hz screen
 * (frame-cap.ts), for as many frames as `__skip` says.
 */
const letSkip = (page: Page) =>
  page.evaluate(async () => {
    const served = performance
      .getEntriesByType("resource")
      .map((e) => e.name)
      .find((name) => name.includes("/frame-cap.ts"))!;
    const { FrameCap } = await import(served),
      real = FrameCap.prototype.draw,
      w = window as any;
    w.__skip = 0;
    FrameCap.prototype.draw = function (now: number) {
      const due = real.call(this, now);
      return w.__skip > 0 ? (w.__skip--, false) : due;
    };
  });

/** Do `act` right after a paint, then see `frames` more. */
const doing = (page: Page, name: string, act: string, frames = 25) =>
  page.evaluate(
    async ([name, act, frames]) => {
      const w = window as any;
      w.__doing = name;
      const from = w.__seen.frames;
      await new Promise<void>((done) => {
        w.__act = () => {
          new Function(act)();
          done();
        };
      });
      while (w.__seen.frames < from + frames)
        await new Promise((r) => requestAnimationFrame(r));
    },
    [name, act, frames] as const,
  );

/**
 * One moment of the Plaza drawn twice, whole and then as the open Shop has
 * it: how far apart the two are past the panel, and what the second saved.
 */
const compareAt = (page: Page, x: number, y: number) =>
  page.evaluate(
    async ([x, y]) => {
      const w = window as any;
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, face: 1 });
      const served = performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .find((name) => name.includes("/under-panel.ts"))!;
      const { UnderPanel } = await import(served),
        real = UnderPanel.prototype.draw,
        proto = CanvasRenderingContext2D.prototype as any;
      /** Run `paint`, counting what it asks of the canvas `g`. */
      const counting = (g: CanvasRenderingContext2D, paint: () => void) => {
        let asked = 0;
        const kept = ["drawImage", "fill", "stroke"].map((name) => {
          const native = proto[name];
          proto[name] = function (...a: unknown[]) {
            if (this === g) asked++;
            return native.apply(this, a);
          };
          return () => (proto[name] = native);
        });
        paint();
        kept.forEach((back) => back());
        return asked;
      };
      /** Run `paintings` of one moment: the clock and the dice stand still. */
      const inOneMoment = (paintings: () => void) => {
        const { now } = performance,
          { random } = Math,
          moment = now.call(performance);
        performance.now = () => moment;
        Math.random = () => 0.5;
        try {
          paintings();
        } finally {
          performance.now = now;
          Math.random = random;
        }
      };
      // The camera glides there and comes to rest; then a few frames, for
      // what is kept from then on (still-ground.ts).
      await new Promise((r) => setTimeout(r, 3500));
      let frame = 0,
        tries = 0;
      return await new Promise<any>((done, fail) => {
        const compare = (
          g: CanvasRenderingContext2D,
          paint: () => void,
          sparing: () => void,
        ) => {
          const { width, height } = g.canvas,
            read = () => g.getImageData(0, 0, width, height).data,
            on = g.canvas.getBoundingClientRect(),
            k = width / on.width,
            panel = document
              .querySelector(".plaza-layer > .ui-panel-host > .ui-panel")!
              .getBoundingClientRect();
          /** How far two pictures are apart past the panel, and where. */
          const between = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
            const worst = { apart: 0, pixels: 0, at: "", was: "", is: "" };
            for (let y = 0; y < height; y++)
              for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4,
                  far = Math.max(
                    Math.abs(a[i]! - b[i]!),
                    Math.abs(a[i + 1]! - b[i + 1]!),
                    Math.abs(a[i + 2]! - b[i + 2]!),
                  );
                if (!far) continue;
                const hidden =
                  x >= (panel.left - on.left) * k &&
                  x + 1 <= (panel.right - on.left) * k &&
                  y >= (panel.top - on.top) * k &&
                  y + 1 <= (panel.bottom - on.top) * k;
                if (hidden) continue;
                worst.pixels++;
                if (far <= worst.apart) continue;
                worst.apart = far;
                worst.at = `${x},${y} of ${width}x${height}`;
                worst.was = a.slice(i, i + 3).join();
                worst.is = b.slice(i, i + 3).join();
              }
            return worst;
          };
          // A frame's first painting moves its sparks on: not compared.
          paint();
          const all = counting(g, paint),
            whole = read();
          paint();
          const itself = between(whole, read());
          // While the camera glides, the whole scene painted twice is not
          // quite one picture either: such a moment tells nothing.
          if (itself.apart) return { itself };
          g.save();
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = "#ff00ff";
          g.fillRect(0, 0, width, height);
          g.restore();
          const some = counting(g, sparing),
            now = read();
          let undrawn = 0;
          for (let i = 0; i < now.length; i += 4)
            if (now[i] === 255 && !now[i + 1] && now[i + 2] === 255) undrawn++;
          return {
            itself,
            ...between(whole, now),
            undrawn: +(undrawn / (width * height)).toFixed(2),
            asked: +(some / all).toFixed(2),
          };
        };
        UnderPanel.prototype.draw = function (
          g: CanvasRenderingContext2D,
          covered: boolean,
          paint: () => void,
        ) {
          const sparing = () => real.call(this, g, covered, paint);
          if (++frame < 15 || frame % 5) return sparing();
          try {
            inOneMoment(() => {
              const seen = compare(g, paint, sparing);
              if (!seen.itself.apart) done({ ...seen, tries: ++tries });
              else if (++tries >= 30)
                throw new Error(
                  `the whole Plaza at ${x},${y} never came out the same twice: ${JSON.stringify(seen.itself)}`,
                );
              else return sparing();
              UnderPanel.prototype.draw = real;
            });
          } catch (error) {
            UnderPanel.prototype.draw = real;
            fail(error);
          }
        };
      });
    },
    [x, y] as const,
  );

/** The fountain, the stage's speakers, the pads' beams, the river, the
 * pitch: things that reach far past the place they stand on. */
const SPOTS = [
  [1350, 1100],
  [1640, 360],
  [1640, 60],
  [1120, 210],
  [2160, 210],
  [600, 510],
] as const;

for (const [graphics, tod] of [
  ["high", 0.42],
  ["high", 0.95],
  ["low", 0.42],
  ["low", 0.95],
] as const)
  test(`the Plaza round its Shop is the whole scene's picture, for less (${graphics}, ${tod})`, async ({
    browser,
  }) => {
    test.setTimeout(300_000);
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
    const errors = await openPlaza(page);
    await page.evaluate((tod) => (window as any).__plaza.setTod(tod), tod);
    await openShop(page);
    for (const [x, y] of SPOTS) {
      const seen = await compareAt(page, x, y);
      console.log(graphics, tod, x, y, JSON.stringify(seen));
      expect(
        seen.apart,
        `past the panel at ${x},${y}: ${JSON.stringify(seen)}`,
      ).toBeLessThanOrEqual(2);
      expect(seen.asked, `draws asked for at ${x},${y}`).toBeLessThan(0.95);
      expect(seen.undrawn, `left undrawn at ${x},${y}`).toBeGreaterThan(0.1);
    }
    expect(errors).toEqual([]);
    await context.close();
  });

for (const graphics of ["high", "low"])
  test(`no undrawn part of the Plaza shows as its Shop opens, changes size, turns and closes (${graphics})`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.addInitScript(
      (g) => localStorage.setItem("ea-graphics", g),
      graphics,
    );
    const errors = await openPlaza(page);
    await letSkip(page);
    await watchFrames(page);
    const seen = () => page.evaluate(() => (window as any).__seen);
    const tap = (selector: string) =>
      `document.querySelector(${JSON.stringify(selector)}).click()`;
    await doing(page, "opening", tap("#account-coins"), 60);
    await settle(page);
    await doing(page, "open", "", 20);
    expect((await seen()).hid, "frames with a part undrawn").toBeGreaterThan(5);
    // Smaller, then as it was: what it uncovers is drawn in that same frame.
    await doing(
      page,
      "smaller",
      `document.querySelector(${JSON.stringify(SHOP)}).style.bottom = "90px"`,
    );
    await doing(
      page,
      "larger",
      `document.querySelector(${JSON.stringify(SHOP)}).style.bottom = ""`,
    );
    for (const [width, height] of [
      [667, 375],
      [390, 844],
      [932, 430],
    ]) {
      await page.evaluate(
        (name) => ((window as any).__doing = name),
        `turned to ${width}x${height}`,
      );
      await page.setViewportSize({ width, height });
      await doing(page, `at ${width}x${height}`, "");
    }
    await doing(
      page,
      "closing",
      `window.__skip = 1; document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`,
      40,
    );
    await expect(page.locator(SHOP)).toHaveCount(0);
    await doing(page, "opening again", tap("#account-coins"), 60);
    await doing(
      page,
      "closed at once",
      `window.__skip = 1; ${tap(`${SHOP} [data-ui-close]`)}`,
      40,
    );
    const { bare, frames } = await seen();
    console.log(graphics, frames, "frames", JSON.stringify(bare.slice(0, 6)));
    expect(bare).toEqual([]);
    expect(errors).toEqual([]);
    await context.close();
  });
