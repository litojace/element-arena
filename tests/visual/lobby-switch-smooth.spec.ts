import { expect, test, type Browser, type Page } from "@playwright/test";
import { openLobby } from "./helpers";

/**
 * Switching fighters in the Lobby (its ‹ › arrows) only shows what is made
 * already (owner, 15 Dec 2026: "lúc chuyển tướng qua lại ở lobby khá là
 * giật lag khựng khựng").
 *
 * Each switch used to restyle and lay the page out inside the tap (Phaser
 * measuring its new parent, the home screen rebuilding its hidden panel
 * and reading the scroll, the den's camera), restyle the whole page for
 * the body's `--element` and the whole Lobby layer for `--fighter`, build
 * the new look's rig parts and their textures, and draw the still fighter
 * for the frames until the rig was posed. On a 4× slowed CPU that was a
 * 170–300 ms tap and a 110–180 ms frame after it at every switch.
 *
 * Now the rig makes the fighters one arrow away ahead, in quiet moments
 * (shop-preview.ts prepare), and a switch onto one keeps the last frame up
 * until the new look is posed. Counted, not timed, as battle-style-budget
 * does: these counts are the same on a fast or a slow machine, and each is
 * what made the long frames. LOBBY_SWITCH_MEASURE=1 prints them, with the
 * frame times on a 4× slowed CPU, without judging.
 */
const LIMITS = {
  /** Style recalculations or layouts forced inside the tap. Before: 3–5. */
  forcedInTap: 0,
  /** Elements in the largest recalculation of a switch. Before: 382. */
  perRecalcMax: 150,
  /** Rig textures made between the tap and the new look's first frame. */
  artMade: 0,
};
const MEASURE = !!process.env.LOBBY_SWITCH_MEASURE;

test.use({
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true,
});

/** Counts each texture the Lobby's rig makes (Phaser's loader sets an
 *  image's source for every SVG part), and the art's state each frame. */
async function watchArt(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown> & {
      __artMade: number;
      __counting: boolean;
    };
    w.__artMade = 0;
    w.__counting = false;
    const src = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      "src",
    )!;
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      ...src,
      set(value: string) {
        // The rig's (Phaser's), not the battle's prepaint (blob images
        // painted in quiet moments by fighter-prepaint.ts).
        if (
          w.__counting &&
          /^(data:image\/svg|blob:)/.test(String(value)) &&
          /phaser/i.test(new Error().stack ?? "")
        )
          w.__artMade++;
        src.set!.call(this, value);
      },
    });
  });
}

/** Rig textures made so far (all of them, at any time). */
const texturesMade = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { __artMade: number; __counting: boolean };
    w.__counting = true;
    return w.__artMade;
  });

/** Wait until the rig has made both neighbours (shop-preview.ts writes
 *  how many on its stage), with the rig's textures counted from now. */
async function neighboursMade(page: Page) {
  await texturesMade(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveAttribute(
    "data-prepared",
    "2",
    { timeout: 60_000 },
  );
}

/**
 * One arrow tap, from the tap until the new fighter's first frame: the
 * textures made meanwhile, whether the art stayed posed every frame, and
 * the frame times.
 */
async function step(page: Page, direction: 1 | -1) {
  return page.evaluate(async (direction) => {
    const w = window as unknown as { __artMade: number };
    const art = document.getElementById("lobby-fighter-art")!;
    const from = art.dataset.previewChampion;
    const made = w.__artMade;
    const frames: number[] = [];
    let stillShown = false;
    const start = performance.now();
    let last = start;
    const posed = new Promise<void>((resolve) => {
      // The rig writes its clock on the stage at every frame it draws; the
      // old look draws none while the new one is set up.
      const watch = new MutationObserver(() => {
        if (art.dataset.previewChampion === from) return;
        watch.disconnect();
        resolve();
      });
      const tick = (t: number) => {
        frames.push(Math.round(t - last));
        last = t;
        if (!art.classList.contains("is-ready")) stillShown = true;
        if (frames.length < 120) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      // Armed after the tap's own work: the champion changes in the tap.
      queueMicrotask(() =>
        watch.observe(art, {
          attributes: true,
          attributeFilter: ["data-animation-time"],
        }),
      );
    });
    document
      .querySelector<HTMLElement>(`[data-lobby-step="${direction}"]`)!
      .click();
    const tap = Math.round(performance.now() - start);
    await posed;
    const ms = Math.round(performance.now() - start);
    // Counted up to the new look's first frame: right after it, the rig
    // starts making the next neighbours in quiet moments, as it should.
    const artMade = w.__artMade - made;
    // A few frames more for the frame times.
    await new Promise((r) => setTimeout(r, 400));
    return {
      to: art.dataset.previewChampion,
      tap,
      posedAfter: ms,
      artMade,
      stillShown,
      longestFrame: Math.max(...frames.slice(1)),
    };
  }, direction);
}

/** Recalculations and layouts in the trace: those inside a tap, and sizes. */
function readTrace(trace: { traceEvents?: TraceEvent[] }) {
  const events = (trace.traceEvents ?? []).filter((e) => e.ph === "X");
  const taps = events.filter(
    (e) => e.name === "EventDispatch" && e.args?.data?.type === "click",
  );
  const work = events.filter(
    (e) => e.name === "UpdateLayoutTree" || e.name === "Layout",
  );
  const forced = taps.map(
    (tap) =>
      work.filter(
        (e) =>
          e.tid === tap.tid &&
          e.ts >= tap.ts &&
          e.ts + (e.dur ?? 0) <= tap.ts + (tap.dur ?? 0),
      ).length,
  );
  // From the first tap: what the Lobby still does before it (the renderer
  // up, the neighbours made) is no switch.
  const firstTap = Math.min(...taps.map((tap) => tap.ts));
  // The page's own: an SVG picture is a document too, and is styled whole
  // once, when it is first painted (251 elements of a fighter painted ahead
  // for a battle, on a slow machine only: the CI run 52059441633).
  const page = (trace.traceEvents ?? [])
    .find((e) => e.name === "TracingStartedInBrowser")
    ?.args?.data?.frames?.find((frame) => frame.isOutermostMainFrame)?.frame;
  if (!page) throw new Error("the trace doesn't name the page's frame");
  const counts = work
    .filter(
      (e) =>
        e.name === "UpdateLayoutTree" &&
        e.ts >= firstTap &&
        e.args?.beginData?.frame === page,
    )
    .map((e) => e.args?.elementCount ?? 0);
  return {
    taps: taps.length,
    forcedInTap: Math.max(0, ...forced),
    perRecalcMax: Math.max(0, ...counts),
  };
}
type TraceEvent = {
  name: string;
  ph: string;
  ts: number;
  dur?: number;
  tid: number;
  args?: {
    data?: {
      type?: string;
      frames?: { frame: string; isOutermostMainFrame?: boolean }[];
    };
    beginData?: { frame?: string };
    elementCount?: number;
  };
};

async function measure(browser: Browser, page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const switches: Awaited<ReturnType<typeof step>>[] = [];
  await browser.startTracing(page, {
    categories: ["devtools.timeline", "disabled-by-default-devtools.timeline"],
  });
  // Back and forth, as players browse: each target is one arrow away from
  // where the last switch left the stage, so it was made ahead.
  for (const direction of [1, 1, -1, -1] as const) {
    await neighboursMade(page);
    // A phone's speed while the switch runs (the counts don't depend on it).
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    switches.push(await step(page, direction));
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  }
  const trace = readTrace(JSON.parse((await browser.stopTracing()).toString()));
  return { switches, trace };
}

test("switching fighters in the Lobby only shows what is made ahead", async ({
  page,
  browser,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Chromium's trace counts elements");
  test.setTimeout(240_000);
  await watchArt(page);
  const errors = await openLobby(page);
  const art = page.locator("#lobby-fighter-art");
  await expect(art).toHaveClass(/is-ready/, { timeout: 60_000 });
  // A rig that came late fades in over the still artwork, which then steps
  // aside: one recalculation of about 409 elements, counted as a switch's
  // when a slow runner's fade ended inside the trace (run 51648778574).
  await expect(art).not.toHaveClass(/is-swapping/, { timeout: 60_000 });
  const first = await art.getAttribute("data-preview-champion");
  const r = await measure(browser, page);
  console.log("LOBBY_SWITCH", JSON.stringify(r));
  // It went there and back.
  expect(r.switches.map((s) => s.to)[3]).toBe(first);
  expect(new Set(r.switches.map((s) => s.to)).size).toBe(3);
  expect(r.trace.taps).toBe(4);
  if (MEASURE) return;
  expect(r.trace.forcedInTap, "style or layout forced in a tap").toBe(
    LIMITS.forcedInTap,
  );
  expect(r.trace.perRecalcMax, "elements in one recalculation").toBeLessThan(
    LIMITS.perRecalcMax,
  );
  for (const s of r.switches) {
    expect(s.artMade, `textures made switching to ${s.to}`).toBe(
      LIMITS.artMade,
    );
    // The last frame stays up until the new one is posed: the still art
    // is never drawn for those frames.
    expect(s.stillShown, `the still art shown switching to ${s.to}`).toBe(
      false,
    );
  }
  expect(errors).toEqual([]);
});
