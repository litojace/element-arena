import { expect, test, type Page } from "@playwright/test";
import { openPlaza } from "./helpers";
import { canvasesInMemory } from "./memory-canvases";

// A lap of the Dash Track keeps its pace (owner, 25 Dec 2026: frames dropped
// with the timer running, worst on the upper and lower bends). What a lap
// may cost the page's thread is counted here, not timed: the pictures one
// task prepares when you meet somebody new, the markup the timer parses,
// and what is drawn where nobody can see it. The timings are in
// docs/network-performance.md, "The Plaza round the Dash Track".

test.use({ viewport: { width: 832, height: 384 }, deviceScaleFactor: 1 });

/** The middle of the lane, `turn` of a lap clockwise from the top. */
const onLane = (turn: number) => {
  const a = -Math.PI / 2 + turn * 2 * Math.PI;
  return {
    x: Math.round(540 + Math.cos(a) * 331),
    y: Math.round(930 + Math.sin(a) * 229),
  };
};
const stand = (page: Page, at: { x: number; y: number }) =>
  page.evaluate(({ x, y }) => {
    const w = window as any;
    w.__plazaPosition(x, y);
    w.__plaza.place({ x, y, vx: 0, vy: 0 });
  }, at);
const framesDrawn = (page: Page, n: number) =>
  page.evaluate(async (n) => {
    const drawn = () => (window as any).__plaza.health().frames.drawn[0],
      until = drawn() + n;
    while (drawn() < until) await new Promise(requestAnimationFrame);
  }, n);

/** Wait until the camera has come to rest with `at` and you in it: a body
 *  out of sight takes its skin's trail with it, and after a jump that is
 *  you. (Both: a snapshot sent before the jump can put you back for a
 *  moment, in the old view.) */
const cameraThere = async (page: Page, at: { x: number; y: number }) => {
  const look = () =>
    page.evaluate((at) => {
      const p = (window as any).__plaza,
        { x0, y0, x1, y1 } = p.view(),
        shows = ({ x, y }: { x: number; y: number }) =>
          x > x0 && x < x1 && y > y0 && y < y1;
      return {
        corner: `${Math.round(x0)},${Math.round(y0)}`,
        there: shows(at) && shows(p.P),
      };
    }, at);
  for (let last = "", now = await look(); ; now = await look()) {
    if (now.there && now.corner === last) return;
    last = now.corner;
    await framesDrawn(page, 3);
  }
};

/** A part of the Plaza, in Plaza px. */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
/**
 * The pictures the Plaza puts wholly outside `box` when it draws it, more
 * than 400 px past it (the room things are given: shadows and swaying
 * parts). Each by its size, its place from the box's corner, and the
 * Plaza's functions that put it down, nearest first.
 */
const drawnOutOfSight = (page: Page, box: Box) =>
  page.evaluate(({ x, y, w, h }) => {
    const FAR = 400,
      view = Object.assign(document.createElement("canvas"), {
        width: w,
        height: h,
      }),
      proto = CanvasRenderingContext2D.prototype,
      put = proto.drawImage,
      outside: string[] = [];
    const drawnBy = () =>
      (new Error().stack ?? "")
        .split("\n")
        .slice(3, 7)
        .map((line) =>
          line
            .trim()
            .replace(/^at /, "")
            .replace(
              /\(?https?:\/\/[^/]+\/(?:src\/)?([^?:)]+)[^)]*\)?/,
              "($1)",
            ),
        )
        .join(" < ");
    proto.drawImage = function (this: any, ...args: any[]) {
      if (this.canvas === view) {
        const [dx, dy, dw, dh] =
          args.length === 9
            ? args.slice(5)
            : [
                args[1],
                args[2],
                args[3] ?? args[0].width,
                args[4] ?? args[0].height,
              ];
        const m = this.getTransform(),
          xs = [0, 1, 2, 3].map(
            (i) => m.a * (dx + (i & 1) * dw) + m.c * (dy + (i >> 1) * dh) + m.e,
          ),
          ys = [0, 1, 2, 3].map(
            (i) => m.b * (dx + (i & 1) * dw) + m.d * (dy + (i >> 1) * dh) + m.f,
          ),
          [left, right] = [Math.min(...xs), Math.max(...xs)],
          [top, bottom] = [Math.min(...ys), Math.max(...ys)];
        if (right < -FAR || left > w + FAR || bottom < -FAR || top > h + FAR)
          outside.push(
            `${Math.round(right - left)}x${Math.round(bottom - top)} at ` +
              `${Math.round(left)},${Math.round(top)} of ${w}x${h}, by ${drawnBy()}`,
          );
      }
      return (put as any).apply(this, args);
    };
    try {
      (window as any).__plaza.drawInto(view, x, y);
    } finally {
      proto.drawImage = put;
    }
    return outside;
  }, box);

test("somebody new's moving parts are painted one picture a task", async ({
  page,
}) => {
  // Every drawing a rig starts to load, by the task it started in.
  await page.addInitScript(() => {
    const w = window as any,
      src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src")!;
    let task = 0,
      open = false;
    const channel = new MessageChannel();
    channel.port1.onmessage = () => (open = false);
    w.__loads = [] as number[];
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      ...src,
      set(this: HTMLImageElement, url: string) {
        if (new Error().stack?.includes("plaza-rig")) {
          if (!open) {
            open = true;
            task++;
            channel.port2.postMessage(0);
          }
          w.__loads[task - 1] = (w.__loads[task - 1] ?? 0) + 1;
        }
        src.set!.call(this, url);
      },
    });
  });
  await openPlaza(page);
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          (window as any).__loads.reduce((a: number, b: number) => a + b, 0),
        ),
      { timeout: 60_000 },
    )
    .toBeGreaterThan(20);
  const loads = await page.evaluate(() => (window as any).__loads as number[]);
  // (They were all of a look's parts at once: up to 56 in a task.)
  expect(Math.max(...loads)).toBeLessThanOrEqual(2);
});

test("the lap timer writes its digits, never its markup", async ({ page }) => {
  await openPlaza(page);
  await stand(page, onLane(0.4));
  await page.evaluate(() => {
    const a = -Math.PI / 2 + 0.4 * 2 * Math.PI;
    Object.assign((window as any).__plazaWorld.visitors.get("local").lap, {
      travelled: 0.4 * 2 * Math.PI,
      last: a,
      startedAt: Date.now() - 2000,
    });
  });
  const timer = page.locator("#pz-timer");
  await expect(timer).toBeVisible();
  const before = await timer.locator("span").textContent();
  await page.evaluate(() => {
    const w = window as any,
      html = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML")!;
    w.__timerMarkup = 0;
    Object.defineProperty(Element.prototype, "innerHTML", {
      ...html,
      set(this: Element, markup: string) {
        if (/^\d+\.\d\d<small>|>\d+\.\d\d<small>/.test(markup))
          w.__timerMarkup++;
        html.set!.call(this, markup);
      },
    });
  });
  await framesDrawn(page, 20);
  await expect(timer.locator("span")).not.toHaveText(before!);
  expect(await page.evaluate(() => (window as any).__timerMarkup)).toBe(0);
});

test("nothing far off the screen is drawn, and nothing seen is missing", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await canvasesInMemory(page);
  await openPlaza(page);
  await page.evaluate(() => (window as any).__plaza.setTod(0.42));
  const spots = [
    ...Array.from({ length: 24 }, (_, i) => onLane(i / 24)),
    // The square, the pitch, the pond, the runway, and a corner.
    { x: 1350, y: 1100 },
    { x: 2280, y: 900 },
    { x: 2200, y: 1500 },
    { x: 1350, y: 560 },
    { x: 300, y: 300 },
    // The pond half in sight on the right, and from above; the stage's
    // lights from the side and from below.
    { x: 1560, y: 1400 },
    { x: 2210, y: 1120 },
    { x: 800, y: 480 },
    { x: 1350, y: 760 },
  ];
  for (const at of spots) {
    await stand(page, at);
    await cameraThere(page, at);
    const seen = await page.evaluate(() => {
      const p = (window as any).__plaza,
        v = p.view(),
        x = Math.round(v.x0),
        y = Math.round(v.y0),
        w = Math.round(v.x1 - v.x0),
        h = Math.round(v.y1 - v.y0),
        canvas = () =>
          Object.assign(document.createElement("canvas"), {
            width: w,
            height: h,
          }),
        pixels = (c: HTMLCanvasElement) =>
          c.getContext("2d")!.getImageData(0, 0, w, h).data;
      // The same picture without what lies round it, and with it. (Nobody
      // else's body: one past the edge has always taken the last specks of
      // its skin's trail with it, seen or not.)
      const people = [...p.others];
      p.others.clear();
      const view = canvas(),
        withAll = canvas();
      p.drawInto(view, x, y);
      p.drawInto(withAll, x, y, 700);
      for (const [id, body] of people) p.others.set(id, body);
      const a = pixels(view),
        b = pixels(withAll);
      let different = 0;
      // (An edge's anti-aliasing can come out up to 11 of 255 another way.)
      for (let i = 0; i < a.length; i++)
        if (Math.abs(a[i] - b[i]) > 16) different++;
      return { different, box: { x, y, w, h } };
    });
    const where = `at ${at.x},${at.y}`;
    expect.soft(seen.different, `pixels missing ${where}`).toBe(0);
    // (The fishing dock's one small picture is always put down.)
    const outside = await drawnOutOfSight(page, seen.box);
    expect
      .soft(
        outside.length,
        `drawn out of sight ${where}:\n${outside.join("\n")}`,
      )
      .toBeLessThanOrEqual(1);
  }
});

test("a clap's hearts are not drawn once you are far from them", async ({
  page,
}) => {
  // The hearts fly for a second to where you stood on the runway. Their
  // time runs by the frame, 0.05 s at most, so on a slow renderer they
  // outlived the walk to the next place and were put down 1,000 px out of
  // sight (the issue #1771: main's full run, at the corner after the runway).
  await openPlaza(page);
  const runway = { x: 1350, y: 560 };
  await stand(page, runway);
  await cameraThere(page, runway);
  const hearts = () => page.evaluate(() => (window as any).__plaza.hearts());
  await expect.poll(hearts, { timeout: 30_000 }).toBeGreaterThan(0);
  // A view as far down the Plaza as the corner is across it. You stay on
  // the runway, so the claps keep coming: hearts fly before the count and
  // after it, and so during it.
  const seen = await page.evaluate(() => (window as any).__plaza.view());
  const far = await drawnOutOfSight(page, {
    x: Math.round(seen.x0),
    y: Math.round(seen.y0) + 1100,
    w: Math.round(seen.x1 - seen.x0),
    h: Math.round(seen.y1 - seen.y0),
  });
  expect(await hearts()).toBeGreaterThan(0);
  // (The fishing dock's one small picture is always put down.)
  expect(far.filter((picture) => !picture.includes("drawDock"))).toEqual([]);
});

test("a frame asks for the next one before it reads the clock", async ({
  page,
}) => {
  // Timing a frame must not move the next one. Under Playwright's clock a
  // read brings the time up by what the last frame took, so a frame asked
  // for after it came that much later: on CI's slow renderer none fell in
  // the time an Orb Shower's test steps by (plaza-shower-banner.spec.ts).
  await page.addInitScript(() => {
    const w = window as any,
      raf = window.requestAnimationFrame.bind(window),
      read = performance.now.bind(performance);
    // The Plaza's frame under way: clock reads before it asked for the next.
    let reads: number | null = null;
    w.__readsFirst = [] as number[];
    performance.now = () => {
      if (reads !== null) reads++;
      return read();
    };
    window.requestAnimationFrame = (frame) => {
      if (reads !== null && frame.name === "step") {
        w.__readsFirst.push(reads);
        reads = null;
      }
      return raf((now) => {
        reads = frame.name === "step" ? 0 : null;
        frame(now);
        reads = null;
      });
    };
  });
  await openPlaza(page);
  await page.evaluate(() => ((window as any).__readsFirst.length = 0));
  await framesDrawn(page, 5);
  const readsFirst: number[] = await page.evaluate(
    () => (window as any).__readsFirst,
  );
  expect(readsFirst.length).toBeGreaterThanOrEqual(5);
  expect(readsFirst.filter((n) => n > 0)).toEqual([]);
});
