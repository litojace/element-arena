// The end of a match opens on what is ready: from the moment its screen is on
// the page nothing is fetched, no picture is decoded for a canvas, no canvas
// is read back (docs/match-preload.md). The stage is made ahead of it, in the
// round's countdown. And the fight it hides is no longer drawn.
// RESULTS_MEASURE=1 prints what each end did.
import { expect, test, type Page } from "@playwright/test";
import {
  ENDS,
  NO_INSET,
  SIZE,
  playOut,
  settled,
} from "../../scripts/results-2-0/ends";
import { hearSheets, sheetsIn } from "./sheets-heard";

/** Its rooms get fighters no briefing loaded, and end seconds later: a real
 *  match has their sounds long before its end, so here it waits for them. */
const READY_LOOK = {
  inset: NO_INSET,
  lang: "en",
  beforeEnd: sheetsIn,
} as const;

test.use({ viewport: SIZE, isMobile: true, hasTouch: true });

interface Seen {
  at: number;
  what: "fetch" | "svg" | "readback" | "canvas" | "task";
  /** The file, the size, or how long it took (ms). */
  of: string;
  /** Whether the results had come in by then. */
  entered: boolean;
}

/** Notes down, from the page's first line on, what could hold a frame up. */
const watch = (page: Page) =>
  page.addInitScript(() => {
    const seen: { at: number; what: string; of: string }[] = [],
      note = (what: string, of: string, at = performance.now()) =>
        void seen.push({ at, what, of });
    (window as any).__opens = { seen, at: 0, entered: Infinity };
    new MutationObserver((_, watcher) => {
      if (!document.querySelector("#arena-overlay .rx")) return;
      (window as any).__opens.at = performance.now();
      watcher.disconnect();
    }).observe(document, { childList: true, subtree: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        note("task", e.duration.toFixed(0), e.startTime);
    }).observe({ entryTypes: ["longtask"] });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        note("fetch", new URL(e.name).pathname, e.startTime);
    }).observe({ entryTypes: ["resource"] });
    const ctx = CanvasRenderingContext2D.prototype,
      { drawImage, getImageData } = ctx;
    ctx.drawImage = function (this: any, image: any, ...rest: any[]) {
      if (image instanceof HTMLImageElement && /svg/.test(image.src))
        note("svg", `${image.naturalWidth}x${image.naturalHeight}`);
      return (drawImage as any).call(this, image, ...rest);
    } as typeof drawImage;
    ctx.getImageData = function (this: any, ...box: any[]) {
      // (The look at a new renderer's art, seconds into any match; here the
      // match ends that soon. And a canvas kept in memory: no wait for the
      // GPU. A still prize is measured on one, about 1 ms: scene-picture.ts.)
      const inMemory = this.getContextAttributes().willReadFrequently;
      if (!inMemory && !/rig-health/.test(new Error().stack ?? ""))
        note("readback", box.slice(2, 4).join("x"));
      return (getImageData as any).apply(this, box);
    } as typeof getImageData;
    const create = document.createElement;
    document.createElement = function (this: Document, ...a: any[]) {
      if (String(a[0]).toLowerCase() === "canvas") note("canvas", "");
      return (create as any).apply(this, a);
    } as typeof create;
    for (const gl of [WebGLRenderingContext, WebGL2RenderingContext])
      for (const call of ["drawArrays", "drawElements"] as const) {
        const draw = gl.prototype[call] as (...a: any[]) => void;
        (gl.prototype as any)[call] = function (this: any, ...a: any[]) {
          (window as any).__drawn = ((window as any).__drawn ?? 0) + 1;
          return draw.apply(this, a);
        };
      }
  });

/** Notes when the game itself says that its results have come in
 *  (results/screen/entrance.ts): its served file gets a line at its end. */
const hearEntrance = (page: Page) =>
  page.route(/\/results\/screen\/entrance\.ts(\?|$)/, async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    expect(body, "the results' signal").toContain("onResultsEntered");
    await route.fulfill({
      response,
      body: `${body}
onResultsEntered(() => {
  const opens = window.__opens;
  opens.entered = Math.min(opens.entered, performance.now());
});`,
    });
  });

/** How often WebGL (the fight, never the stage) draws in `ms`. */
const drawnIn = (page: Page, ms: number) =>
  page.evaluate(async (ms) => {
    const before = (window as any).__drawn ?? 0;
    await new Promise((done) => setTimeout(done, ms));
    return ((window as any).__drawn ?? 0) - before;
  }, ms);

/** A prize's own thumbnail: a file the app keeps from its first start. */
const PRIZE = /\/frames\/[\w-]+\.svg$/;
/** What goes on loading once the results have come in, and not before (the
 *  rule is app/between-matches.ts, #2274; results-loading.spec.ts holds it):
 *  the skill tiles, and the painting of the next start's curtain. `settled` ends their animations, so on a fast machine that
 *  is before this looks. */
const LATER = /\/(tile|startup-art)-[\w-]+\.webp$/;

const since = (page: Page) =>
  page.evaluate(() => {
    const { seen, at, entered } = (window as any).__opens;
    return (seen as { at: number; what: string; of: string }[])
      .filter((s) => at && s.at >= at)
      .map((s) => ({
        ...s,
        at: Math.round(s.at - at),
        entered: s.at >= entered,
      }));
  }) as Promise<Seen[]>;

for (const name of [
  "duel-win",
  "duel-loss",
  "ffa-first",
  "teams-win",
  "raid-four",
  "raid-wipe",
  // (No Spire: its end is another room in the harness, with other fighters.)
  "story-chest",
])
  test(`${name} opens on what is ready`, async ({ page }) => {
    await watch(page);
    await hearSheets(page);
    await hearEntrance(page);
    await playOut(
      page,
      ENDS.find((e) => e.name === name)!,
      READY_LOOK,
    );
    await settled(page);
    const seen = await since(page);
    if (process.env.RESULTS_MEASURE)
      console.log(
        name,
        seen
          .map((s) => `${s.at}:${s.what} ${s.of}${s.entered ? " (after)" : ""}`)
          .join(" | "),
      );
    expect(
      seen.filter(
        ({ what, of, entered }) =>
          // (A canvas: an aura's ring, painted once at the size it settles at.)
          what !== "task" &&
          what !== "canvas" &&
          !PRIZE.test(of) &&
          !(entered && LATER.test(of)),
      ),
    ).toEqual([]);
  });

test("the fight under the results is not drawn, and the next one is", async ({
  page,
}) => {
  await watch(page);
  await playOut(
    page,
    ENDS.find((e) => e.name === "duel-win")!,
    { inset: NO_INSET, lang: "en" },
  );
  await settled(page);
  await expect.poll(() => drawnIn(page, 400)).toBe(0);
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "countdown";
    w.__push();
  });
  await expect(page.locator("#arena-overlay .rx")).toHaveCount(0);
  expect(await drawnIn(page, 600)).toBeGreaterThan(0);
});

// The fight falls asleep before an Echo has faded out: the plates froze as
// they stood, under the results.
for (const [name, who] of [
  ["teams-loss", "both of a team"],
  ["duel-left", "you, the other gone"],
  ["raid-four", "a raid's party"],
  ["spire-fall", "a climb's Echoes"],
  ["story-waves", "a story's Echoes"],
  ["keeper-win", "a story's helpers"],
] as const)
  test(`no name plate stays under the results: ${who}`, async ({ page }) => {
    await playOut(
      page,
      ENDS.find((e) => e.name === name)!,
      { inset: NO_INSET, lang: "en" },
    );
    await settled(page);
    const plates = page.locator(".battle-nameplate");
    expect(await plates.count()).toBeGreaterThan(0);
    await expect(plates.filter({ visible: true })).toHaveCount(0);
    // Another round: they are back over whoever fights.
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.phase = "countdown";
      for (const p of w.__snap.players) p.hp = p.maxHp ?? 100;
      w.__push();
    });
    await expect(
      page.locator('.battle-nameplate[data-fighter="me"]'),
    ).toBeVisible();
  });
