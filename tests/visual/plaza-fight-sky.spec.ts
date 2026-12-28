import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle, snap } from "./helpers";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";
import { FIGHT_IN_SECONDS } from "../../apps/client/src/plaza/fight/fight-timing";

/*
 * A hooked fish's close-up (plaza/plaza-fight-view.ts) is painted whole: the
 * sky goes on behind the hills. It ended above their lowest dip, and on a
 * wide or tall window (an iPad) the canvas showed through there, black.
 *
 * The last case draws no frame for a second as the fight starts, as a
 * renderer that has fallen behind does. The canvas then still holds the
 * Plaza as the bite left it, the "!" over the angler in its ink ring, and
 * that ring lies in the band judged here: at 1366x1024, 500 to 1,200
 * near-black pixels of it as it pops in. A test that waited by the clock
 * read those (main, the issue #1911: 953, 956 and 997 on CI), so this one
 * waits for the close-up itself (closeUpIsWhole).
 */
const SIZES = [
  { width: 667, height: 375 },
  { width: 1000, height: 900 },
  { width: 1180, height: 820 },
  { width: 1366, height: 1024 },
];
const CASES = [
  ...SIZES.map((size) => ({ size, stalled: false })),
  { size: SIZES[3], stalled: true },
];

/**
 * Hold the page's animation frames from now on: none is drawn until
 * `__framesAgainIn(ms)` has run out. Resolves once the frame already asked
 * for has been drawn, so what follows finds the canvas standing still.
 */
const holdFrames = (page: Page) =>
  page.evaluate(async () => {
    const w = window as any,
      raf = window.requestAnimationFrame.bind(window),
      held: FrameRequestCallback[] = [];
    window.requestAnimationFrame = (cb) => (held.push(cb), 0);
    w.__framesAgainIn = (ms: number) =>
      setTimeout(() => {
        window.requestAnimationFrame = raf;
        for (const cb of held) raf(cb);
      }, ms);
    await new Promise((drawn) => raf(drawn));
  });

/**
 * The close-up has come in whole, by the fight's own clock: the frame that
 * takes that clock past FIGHT_IN_SECONDS is the first to draw the close-up
 * alone (plaza-scene.ts, drawView), and it has drawn by the time the page
 * answers. A clock that never gets there says what the Plaza was doing.
 */
async function closeUpIsWhole(page: Page) {
  try {
    await expect
      .poll(
        () =>
          page.evaluate(
            () => (window as any).__plaza.fishingMode.fight?.t ?? 0,
          ),
        { message: "the fight's clock, for its close-up to have come in" },
      )
      .toBeGreaterThanOrEqual(FIGHT_IN_SECONDS);
  } catch (error) {
    const health = await page.evaluate(() => (window as any).__plaza.health());
    throw new Error(
      `${(error as Error).message}\nThe Plaza: ${JSON.stringify(health)}`,
    );
  }
}

for (const { size, stalled } of CASES)
  test(`no gap between the sky and the hills (${size.width}x${size.height}${
    stalled ? ", no frame for a second" : ""
  })`, async ({ browser }, info) => {
    const context = await browser.newContext({
      viewport: size,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    const errors = await openPlaza(page);
    const phaseIs = (phase: string) =>
      expect
        .poll(() =>
          page.evaluate(() => (window as any).__plaza.fishingMode.phase),
        )
        .toBe(phase);
    await page.evaluate(
      ({ x, y }) => {
        const w = window as any;
        w.__plazaBiteAfter = 600_000;
        w.__plazaBiteHold = true;
        w.__plaza.holdFishLanding(true);
        w.__plazaPosition(x, y);
      },
      PLAZA_SPOTS.find((s) => s.id === "fish")!,
    );
    await page.locator("#pz-interact").click();
    const act = page.locator("#pz-fish-act");
    await act.click();
    await phaseIs("wait");
    await page.evaluate(() => (window as any).__plazaBiteNow());
    await phaseIs("bite");
    if (stalled) await holdFrames(page);
    // (At once: a pulsing button is never still, and the bite is short.)
    await act.dispatchEvent("pointerdown");
    await phaseIs("fight");
    await settle(page);
    if (stalled)
      await page.evaluate(() => (window as any).__framesAgainIn(1000));
    await closeUpIsWhole(page);
    // Midday: nothing from the sky to the wood is near black. The far bank
    // is 30% down; the hills' lowest dip is two thirds of the way to it.
    const black = await page.evaluate(() => {
      const cv = document.getElementById("pz-cv") as HTMLCanvasElement,
        copy = document.createElement("canvas"),
        h = Math.floor(cv.height * 0.3 * 0.72);
      copy.width = cv.width;
      copy.height = h;
      const g = copy.getContext("2d")!;
      g.drawImage(cv, 0, 0);
      const d = g.getImageData(0, 0, cv.width, h).data;
      // How many, and what a red run saw: the box they lie in, how many
      // columns and rows hold one, how many were never drawn (alpha 0),
      // the first one's colour, the Plaza's hour and where Leave stands
      // (the gauge is placed over it).
      let n = 0,
        clear = 0,
        first = "",
        x0 = cv.width,
        x1 = -1,
        y0 = h,
        y1 = -1;
      const columns = new Set<number>(),
        rows = new Set<number>();
      for (let i = 0; i < d.length; i += 4)
        if (Math.max(d[i], d[i + 1], d[i + 2]) < 40) {
          const x = (i / 4) % cv.width,
            y = Math.floor(i / 4 / cv.width);
          n++;
          if (d[i + 3] === 0) clear++;
          first ||= `rgba(${d[i]},${d[i + 1]},${d[i + 2]},${d[i + 3]}) at ${x},${y}`;
          columns.add(x);
          rows.add(y);
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
      if (!n) return { n, where: "" };
      const fight = (window as any).__plaza.fishingMode.fight,
        leave = document
          .getElementById("pz-fish-exit")!
          .getBoundingClientRect();
      return {
        n,
        where:
          `${n} from ${x0},${y0} to ${x1},${y1} of ${cv.width}x${cv.height} ` +
          `(the band is ${h} tall), in ${columns.size} columns and ${rows.size} rows, ` +
          `${clear} never drawn, the first ${first}; ` +
          `the fight ${fight?.result} at ${fight?.t?.toFixed(2)} s, ` +
          `the hour ${document.getElementById("pz-clock")?.textContent?.trim()}, ` +
          `Leave's top at ${Math.round(leave.top)}, ` +
          `graphics ${document.querySelector(".plaza-layer")?.getAttribute("data-graphics")}, ` +
          `pixel ratio ${devicePixelRatio}, ` +
          `the Plaza ${JSON.stringify((window as any).__plaza.health())}`,
      };
    });
    await snap(page, info, `plaza-fight-sky-${size.width}x${size.height}`);
    expect(
      black.n,
      `black pixels between the sky and the hills: ${black.where}`,
    ).toBe(0);
    expect(errors).toEqual([]);
    await context.close();
  });
