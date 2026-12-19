import { expect, test, type Browser } from "@playwright/test";
import { openLobby } from "./helpers";

/**
 * DIAGNOSTIC for the issue #1478, never merged: what CI's renderer does
 * between the Lobby being built and lobby-fighter-rig.spec.ts's read of the
 * still fighter (line 112). Each round opens the Lobby as that test does
 * and prints one DIAG_1478 line. Odd rounds keep the development-only
 * story-dev import (main.ts, #1445) from loading, to see what it costs.
 */
const ROUNDS = Number(process.env.DIAG_ROUNDS || 12);
const art = "#lobby-fighter-art";

async function round(browser: Browser, index: number) {
  const noStory = index % 2 === 1;
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  try {
    const page = await context.newPage();
    if (noStory)
      await page.route(/\/story\/story-dev\.ts/, (route) => route.abort());
    await page.addInitScript(() => {
      const w = window as any;
      const seen: Record<string, number> = {};
      const frames: number[] = [];
      w.__diag = { seen, frames, classes: [] as [number, string][] };
      const mark = (key: string) =>
        (seen[key] ??= Math.round(performance.now()));
      let lastClass = "";
      const check = () => {
        const el = document.getElementById("lobby-fighter-art");
        if (el) {
          mark("built");
          if (el.className !== lastClass) {
            lastClass = el.className;
            w.__diag.classes.push([
              Math.round(performance.now()),
              el.className
                .replace("lobby-fighter-art fighter-rig-stage", "")
                .trim(),
            ]);
          }
          if (el.querySelector(":scope > canvas")) mark("canvas");
          if (el.classList.contains("is-ready")) mark("ready");
          if (el.classList.contains("is-swapping")) mark("swapStart");
          else if (seen.swapStart) mark("swapEnd");
        }
        const curtain = document.getElementById("server-startup");
        if (curtain) {
          mark("curtainUp");
          if (curtain.classList.contains("is-leaving")) mark("curtainLeaving");
        } else if (seen.curtainUp) mark("curtainGone");
        if (w.__storyComic) mark("storyDev");
      };
      new MutationObserver(check).observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["class"],
      });
      // Every frame's time, to read the frame pace round the swap.
      const frame = (now: number) => {
        frames.push(Math.round(now));
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    const started = Date.now();
    await openLobby(page);
    const opened = Date.now() - started;
    await expect(page.locator(art)).toHaveClass(/is-ready/, {
      timeout: 60_000,
    });
    const now = () => page.evaluate(() => Math.round(performance.now()));
    const sawReady = await now();
    const clock = () =>
      page.evaluate(
        (s) =>
          Number(document.querySelector<HTMLElement>(s)!.dataset.animationTime),
        art,
      );
    const t1 = await clock();
    await expect.poll(clock, { timeout: 10_000 }).toBeGreaterThan(t1);
    // The original test measures boxes here: one evaluate, about as long.
    await page.evaluate(
      (s) => document.querySelector(s)!.getBoundingClientRect().width,
      art,
    );
    const read = await page.evaluate((s) => {
      const el = document.querySelector(s)!;
      return {
        at: Math.round(performance.now()),
        vis: getComputedStyle(el.querySelector(".fighter-character")!)
          .visibility,
        cls: el.className,
      };
    }, art);
    // Whatever was read, the still must step aside in the end.
    let hiddenAt: number | null = null;
    try {
      await expect
        .poll(
          () =>
            page.evaluate(
              (s) =>
                getComputedStyle(
                  document.querySelector(`${s} .fighter-character`)!,
                ).visibility,
              art,
            ),
          { timeout: 20_000, intervals: [50] },
        )
        .toBe("hidden");
      hiddenAt = await now();
    } catch {
      hiddenAt = null;
    }
    const diag = await page.evaluate(() => (window as any).__diag);
    const { seen, frames } = diag as {
      seen: Record<string, number>;
      frames: number[];
    };
    const gaps = (from: number, to: number) => {
      const inside = frames.filter((f) => f >= from && f <= to);
      const g = inside.slice(1).map((f, i) => f - inside[i]);
      return {
        frames: inside.length,
        maxGap: g.length ? Math.max(...g) : 0,
      };
    };
    console.log(
      "DIAG_1478 " +
        JSON.stringify({
          round: index,
          storyDev: noStory ? "blocked" : (seen.storyDev ?? "never"),
          built: seen.built,
          canvas: seen.canvas,
          ready: seen.ready,
          rigWait: seen.ready - seen.built,
          swap: seen.swapStart ? [seen.swapStart, seen.swapEnd ?? null] : null,
          curtainLeaving: seen.curtainLeaving,
          curtainGone: seen.curtainGone,
          openLobbyMs: opened,
          sawReady,
          read,
          hiddenAt,
          builtToReady: gaps(seen.built, seen.ready),
          swapFrames: seen.swapStart
            ? gaps(seen.swapStart, seen.swapEnd ?? seen.swapStart + 20_000)
            : null,
          classes: diag.classes,
        }),
    );
    return read.vis;
  } finally {
    await context.close();
  }
}

test("diagnostic: the Lobby rig's arrival, the swap and the curtain on this renderer", async ({
  browser,
}) => {
  test.setTimeout(900_000);
  const read: string[] = [];
  for (let i = 0; i < ROUNDS; i++) read.push(await round(browser, i));
  console.log("DIAG_1478_READS " + JSON.stringify(read));
});
