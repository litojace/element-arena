// The coin draws its own even ink ring, and a Void Shard its violet rim. A
// bare icon's edge on top of them doubled it, and its shadow made one side
// thicker (owner, 31 Dec 2026, on the results: "phần đen bao bọc uneven").
import { expect, test, type Page } from "@playwright/test";
import {
  ENDS,
  NO_INSET,
  SMALL,
  playOut,
  settled,
} from "../../scripts/results-2-0/ends";
import { doubleEdged, rimWidths } from "./coin-ring";
import { hubMenu, openHub, openPlaza, settle, snap } from "./helpers";

const end = (name: string) => ENDS.find((e) => e.name === name)!;

test("the results' coin has one rim, as wide on every side", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
      viewport: SMALL,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3,
    }),
    page = await context.newPage();
  await playOut(page, end("duel-win"), { inset: NO_INSET, lang: "en" });
  await settled(page);
  await snap(page, info, "coin-ring-results");
  const widths = await rimWidths(page, page.locator(".rx-reward .rx-coin"));
  expect(Math.min(...widths)).toBeGreaterThan(1);
  expect(
    Math.max(...widths) - Math.min(...widths),
    `rim, px at scale 3: ${widths}`,
  ).toBeLessThanOrEqual(1);
  await context.close();
});

for (const name of ["duel-win", "raid-clear", "spire-gate", "story-chest"])
  test(`nothing draws a second edge round a coin or a shard: ${name}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
        viewport: SMALL,
        isMobile: true,
        hasTouch: true,
      }),
      page = await context.newPage();
    await playOut(page, end(name), { inset: NO_INSET, lang: "en" });
    await settled(page);
    const more = page.locator("#result-details");
    if (await more.count()) await more.tap();
    const seen = await doubleEdged(page);
    expect(seen.rimmed).toBeGreaterThan(0);
    expect(seen.found).toEqual([]);
    await context.close();
  });

const HUB = [
  "shop",
  "wardrobe",
  "journey",
  "missions",
  "ranks",
  "friends",
  "raids",
];
test("nothing draws a second edge round a coin or a shard: the hub", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.setViewportSize(SMALL);
  const found: string[] = [];
  let rimmed = 0;
  const look = async (page: Page, where: string) => {
    await settle(page);
    const seen = await doubleEdged(page);
    rimmed += seen.rimmed;
    found.push(...seen.found.map((f) => `${where}: ${f}`));
  };
  // The harness gives no missions of its own.
  await page.addInitScript(() => {
    (window as any).__missions = [
      {
        day: new Date().toISOString().slice(0, 10),
        slot: 0,
        id: "play-2",
        tier: "easy",
        text: "Play 2 matches",
        progress: 1,
        target: 2,
        coins: 40,
        done: false,
      },
    ];
  });
  await openHub(page);
  await look(page, "lobby");
  for (const action of HUB) {
    await openHub(page);
    await hubMenu(page, action);
    await expect(
      page.locator(".ui-panel-host .ui-panel").first(),
    ).toBeVisible();
    if (action === "missions")
      await expect(page.locator(".missions-pay .ui-coin")).toHaveCount(1);
    await look(page, action);
  }
  expect(rimmed).toBeGreaterThan(10);
  expect(found).toEqual([]);
});

test("nothing draws a second edge round a coin or a shard: the Plaza", async ({
  page,
}) => {
  await page.setViewportSize(SMALL);
  await openPlaza(page);
  await page.click("#pz-quests [data-qopen]");
  // A notice of coins too (its coin comes with it).
  await page.evaluate(() => {
    const w = window as any,
      before = structuredClone(w.__plaza.progress);
    before.quests.lap = { n: 0, done: false };
    w.__sock.fire("plaza-progress", before);
    const after = structuredClone(before);
    after.quests.lap = { n: 1, done: true };
    w.__sock.fire("plaza-progress", after);
  });
  await expect(page.locator("#toast .coin-words svg")).toHaveCount(1);
  await settle(page);
  const seen = await doubleEdged(page);
  expect(seen.rimmed).toBeGreaterThan(0);
  expect(seen.found).toEqual([]);
});
