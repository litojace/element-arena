import { expect, test, type Browser, type Page } from "@playwright/test";
import { writeFileSync } from "node:fs";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
} from "./helpers";
import { pictureDiff } from "./picture-diff";

/**
 * On Android every arrow over the court, toward the enemy, an ally or an
 * attack's answer, is a layer of its own (docs/network-performance.md,
 * section 33). They move every frame, the enemy's from the fight's first;
 * without a layer the browser drew each into a neighbour's and painted that
 * one again each time, about 50 paint tasks in a duel's first second, just
 * where the owner's Moto froze; with it, 16. Counted from Chromium's trace,
 * not timed. iPhone keeps the page as it was, and nothing at rest may look
 * or sit differently.
 */
const ANDROID =
  "Mozilla/5.0 (Linux; Android 16; moto g stylus - 2025) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
/** Paint tasks in the fight's first second: 50 without the layer, 16 with. */
const START_PAINTS = 32;

type Look = {
  width: number;
  height: number;
  touch: boolean;
  dpr?: number;
  inset?: number;
};
async function duel(browser: Browser, userAgent: string, look: Look) {
  const context = await browser.newContext({
    viewport: { width: look.width, height: look.height },
    deviceScaleFactor: look.dpr ?? 2,
    isMobile: look.touch,
    hasTouch: look.touch,
    userAgent,
  });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await openHub(page);
  if (look.inset)
    await page.addStyleTag({
      content: `:root{--safe-left:${look.inset}px!important;--safe-right:${look.inset}px!important;--safe-bottom:21px!important}`,
    });
  await page.evaluate(async () => {
    const w = window as any,
      m = await import("/rooms.ts" as string);
    w.__room("pvp", { mode: "duel", phase: "briefing" });
    const a = new m.Arena("PVP123", "duel");
    a.add("me", "Player 1", "voltkit");
    a.add("p2", "Player 2", "glacelle");
    a.start();
    w.__arena = a;
    w.__pack = () => m.packSnapshot(a.snapshot());
    w.__snap = w.__pack();
  });
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  return { context, page };
}

/**
 * The loading screen done and the page at rest, then "I'm ready", the real
 * countdown and the fight, 30 steps a second.
 */
async function ready(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__brief = setInterval(() => {
      w.__snap = w.__pack();
      w.__push();
    }, 1000 / 30);
  });
  await expect(page.locator(".rv-load.is-loading")).toHaveCount(0, {
    timeout: 70_000,
  });
  await expect(page.locator("#instructions-ready")).toHaveAttribute(
    "data-ready-state",
    "ready",
    {
      timeout: 70_000,
    },
  );
  // The cards have turned over and the Lobby's last pictures are in.
  await page.waitForTimeout(4000);
  await page.evaluate(() => {
    const w = window as any,
      a = w.__arena;
    clearInterval(w.__brief);
    for (const p of a.players) a.acknowledgeInstructions(p.id);
    let phase = "";
    setInterval(() => {
      if (a.phase !== phase)
        performance.mark(`phase:${(phase = w.__phase = a.phase)}`);
      a.tick();
      w.__snap = w.__pack();
      w.__push();
    }, 1000 / 30);
  });
}
const reach = (page: Page, phase: string) =>
  page.waitForFunction((p) => (window as any).__phase === p, phase, {
    timeout: 60_000,
  });

test("Android: the fight's start paints little of the page again", async ({
  browser,
}, info) => {
  const { context, page } = await duel(browser, ANDROID, {
    width: 965,
    height: 434,
    touch: true,
    dpr: 2.8125,
  });
  await ready(page);
  await reach(page, "countdown");
  const path = info.outputPath("start-trace.json");
  await browser.startTracing(page, {
    path,
    categories: ["cc", "blink.user_timing"],
  });
  await reach(page, "playing");
  await page.waitForTimeout(1500);
  const { traceEvents } = JSON.parse(
    (await browser.stopTracing()).toString(),
  ) as { traceEvents: { name: string; ph: string; ts: number }[] };
  const start = traceEvents.find((e) => e.name === "phase:playing")!.ts;
  const paints = traceEvents.filter(
    (e) =>
      e.name === "RasterTask" &&
      e.ph === "X" &&
      e.ts > start - 1e5 &&
      e.ts < start + 9e5,
  ).length;
  console.log(`paint tasks as the fight starts: ${paints}`);
  expect(paints, "the trace saw the page painted").toBeGreaterThan(0);
  expect(paints).toBeLessThan(START_PAINTS);
  await context.close();
});

/**
 * The most one pixel may differ (levels of 255). Drawn in other layers, a few
 * pixels on small marks' edges smooth differently: up to 23 apart where
 * Chromium draws the page in memory (the menu's and the chat's icons at 3×),
 * up to 34 on CI's emulated GPU (the arrows' own edges at 1×). Anything that
 * moved shows 128 or more: the score badge on a layer of its own, tried first
 * and off by part of a pixel, 128 in memory; the arrows put half a pixel
 * aside, 171 at 1× and 204 at 2× on the GPU. The limit sits between.
 */
const EDGE_SMOOTHING = 64;

/** Paint tasks over `ms`, in Chromium's trace. */
async function paintsDuring(browser: Browser, page: Page, ms: number) {
  await browser.startTracing(page, { categories: ["cc"] });
  await page.waitForTimeout(ms);
  const { traceEvents } = JSON.parse(
    (await browser.stopTracing()).toString(),
  ) as { traceEvents: { name: string; ph: string }[] };
  return traceEvents.filter((e) => e.name === "RasterTask" && e.ph === "X")
    .length;
}

test("Android: a raid's moving arrows paint little of the page again", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent: ANDROID,
  });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("raid", { boss: "emberwing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  // The boss, a brazier to light and an ally, all off the screen, and your
  // raider walking: three arrows on the move.
  await page.evaluate(() => {
    const w = window as any,
      s = w.__snap;
    s.phase = "playing";
    s.raid.braziers = [
      { x: 1420, y: 330, radius: 70, progress: 0, litUntil: 0 },
    ];
    s.raid.warnings = [
      {
        id: 4242,
        kind: "brazier-lighting",
        x: 800,
        y: 450,
        tx: 800,
        ty: 450,
        radius: 950,
        at: s.time + 600,
        startedAt: s.time,
      },
    ];
    const me = s.players.find((p: any) => p.id === "me"),
      boss = s.players.find((p: any) => p.raidBoss);
    Object.assign(boss, { x: 1480, y: 420, vx: 0, vy: 0 });
    let ally = s.players.find((p: any) => p !== me && p !== boss);
    if (!ally) {
      ally = { ...structuredClone(me), id: "ally", name: "Ally" };
      s.players.push(ally);
    }
    Object.assign(ally, { x: 1400, y: 760, vx: 0, vy: 0 });
    let turn = 0;
    setInterval(() => {
      turn += 0.06;
      s.time += 1 / 30;
      me.x = 420 + Math.cos(turn) * 60;
      me.y = 470 + Math.sin(turn) * 60;
      w.__push();
    }, 1000 / 30);
  });
  for (const arrow of [
    ".enemy-bearing.is-orbit",
    ".ally-bearing",
    ".answer-bearing",
  ])
    await expect(page.locator(arrow).first(), arrow).not.toHaveAttribute(
      "hidden",
      { timeout: 20_000 },
    );
  await page.waitForTimeout(2000);
  const layers = await paintsDuring(browser, page, 3000);
  await page.evaluate(() =>
    document.querySelector(".arrow-layers")!.classList.remove("arrow-layers"),
  );
  await page.waitForTimeout(1000);
  const none = await paintsDuring(browser, page, 3000);
  console.log(
    `paint tasks in 3 s of a raid: ${layers}, without layers ${none}`,
  );
  expect(layers).toBeLessThan(none / 2);
  await context.close();
});

const LOOKS: Record<string, Look> = {
  "667x375": { width: 667, height: 375, touch: true },
  "844x390": { width: 844, height: 390, touch: true },
  "852x393 with the inset": {
    width: 852,
    height: 393,
    touch: true,
    dpr: 3,
    inset: 59,
  },
  "an open Pixel Fold": { width: 841, height: 701, touch: true },
  "an iPad 11's size": { width: 1210, height: 834, touch: true },
  desktop: { width: 1440, height: 900, touch: false, dpr: 1 },
};
for (const [name, look] of Object.entries(LOOKS))
  test(`the page looks and sits the same with the layer: ${name}`, async ({
    browser,
  }, info) => {
    const { context, page } = await duel(browser, ANDROID, look);
    await page.evaluate(() => {
      const w = window as any,
        a = w.__arena;
      a.phase = "playing";
      a.deadline = a.time + 100;
      w.__snap = w.__pack();
      w.__push();
    });
    // The court moves and is not the page's, and the ping's dot changes
    // colour by itself, and a notice from the harness's room leaves when it
    // likes: hidden. One arrow of each kind stands still on whole pixels, the
    // enemy's in one colour (the game gives it its champion's a moment later),
    // so only its layer can change it.
    await page.addStyleTag({
      content:
        "#game,.player-nameplate,.ping-badge,#toast{visibility:hidden!important}" +
        ".enemy-bearing{--bearing-color:#fff!important;display:flex!important;transform:translate(300px,150px)!important}" +
        ".ally-bearing{transform:translate(360px,150px)!important}" +
        ".answer-bearing{transform:translate(420px,150px)!important}" +
        ":is(.enemy-bearing,.ally-bearing,.answer-bearing) span{transform:rotate(0.4rad)!important}" +
        "*{animation:none!important;transition:none!important}",
    });
    await page.evaluate(() => {
      const frame = document.querySelector(".arrow-layers")!;
      frame.querySelector(".enemy-bearing")!.classList.add("is-orbit");
      for (const kind of ["ally-bearing", "answer-bearing"]) {
        const arrow = document.createElement("div");
        arrow.className = kind;
        arrow.innerHTML = '<span aria-hidden="true"></span>';
        frame.append(arrow);
      }
    });
    await settle(page);
    const ARROWS = [".enemy-bearing", ".ally-bearing", ".answer-bearing"];
    const read = () =>
      page.evaluate(
        (arrows) => ({
          layers: arrows.map(
            (s) => getComputedStyle(document.querySelector(s)!).willChange,
          ),
          boxes: [
            ...arrows.flatMap((s) => [s, `${s} span`]),
            "#hud",
            "#battle-menu",
            ".touch-pad",
          ].map((s) => {
            const r = document.querySelector(s)?.getBoundingClientRect();
            return r && [s, r.x, r.y, r.width, r.height];
          }),
        }),
        ARROWS,
      );
    const on = await read(),
      shotOn = await page.screenshot();
    await page.evaluate(() =>
      document.querySelector(".arrow-layers")!.classList.remove("arrow-layers"),
    );
    const off = await read(),
      shotOff = await page.screenshot();
    await info.attach("own layers", { body: shotOn, contentType: "image/png" });
    await info.attach("without", { body: shotOff, contentType: "image/png" });
    if (process.env.VISUAL_SHOTS) {
      const file = `${process.env.VISUAL_SHOTS}/layer-${look.width}`;
      writeFileSync(`${file}-on.png`, shotOn);
      writeFileSync(`${file}-off.png`, shotOff);
    }
    expect(on.layers).toEqual(ARROWS.map(() => "transform"));
    expect(off.layers).toEqual(ARROWS.map(() => "auto"));
    expect(on.boxes).toEqual(off.boxes);
    const diff = await pictureDiff(page, shotOn, shotOff);
    console.log(`${name}: ${JSON.stringify(diff)}`);
    expect(diff.sizes).toBeUndefined();
    expect(diff.largest, JSON.stringify(diff)).toBeLessThan(EDGE_SMOOTHING);
    await context.close();
  });

test("iPhone keeps its page as it was", async ({ browser }) => {
  const { context, page } = await duel(browser, IPHONE, LOOKS["844x390"]);
  await expect(page.locator(".enemy-bearing")).toHaveCount(1);
  await expect(page.locator(".arrow-layers")).toHaveCount(0);
  await context.close();
});
