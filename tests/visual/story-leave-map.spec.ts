import { expect, test, type Page } from "@playwright/test";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  openHub,
  openPlayModes,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

/*
 * A story stage's results, Leave (story/story-results.ts): a stage the
 * world map started goes back to that map (story/world/map-return.ts), on
 * its chapter's trail, its Back still to PLAY; a stage started any other
 * way (the dev tool) leaves to the Lobby as before. The harness's rooms
 * stand in for the stage's (as in story-results.spec.ts).
 */
type Size = {
  name: string;
  width: number;
  height: number;
  inset?: Insets;
};
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
  { name: "1440x900", width: 1440, height: 900 },
];

/** Part way through chapter 1: Continue plays its fourth stage. */
const STATE = buildStoryState(
  {
    stages: [
      { id: "c1-t1", stars: 7, bestSeconds: 61, clears: 2, encore: false },
      { id: "c1-t2", stars: 3, bestSeconds: 95, clears: 1, encore: false },
      { id: "c1-t3", stars: 1, bestSeconds: 140, clears: 1, encore: false },
    ],
    claims: ["stage:c1-t1", "stage:c1-t2", "stage:c1-t3"],
  },
  [{ chapter: "c1", released: true }],
  STORY_CONTENT,
  STORY_CHAPTERS,
);

/** The Lobby, with a story state to load and a room the stage takes. */
async function start(page: Page, size: Size) {
  await skipTour(page);
  await page.addInitScript((state) => {
    (window as any).__story = state;
    localStorage.setItem("ea-locale", "en");
  }, STATE);
  const errors = await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("pvp", { mode: "ffa", phase: "playing" });
    const reply = w.__reply;
    w.__reply = (ev: string, data: any) => {
      if (ev !== "story-stage") return reply(ev, data);
      w.__snap.story = { stageId: data.stageId, encore: false };
      return { ok: true, id: "me", token: "t", code: w.__snap.code };
    };
  });
  if (size.inset) await setInsets(page, size.inset);
  return errors;
}

/** PLAY → Story → chapter 1's Continue: its next stage, into the fight. */
async function playFromMap(page: Page) {
  await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
  const go = page.locator(".wm-screen [data-wm-go]");
  await expect(go).toBeVisible();
  const stage = await go.getAttribute("data-wm-go");
  await go.click();
  await expect(page.locator(".wm-screen")).toHaveCount(0);
  await pushUntilBattle(page);
  return stage!;
}

/** The fight won: its story results on the overlay. */
async function finish(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "finished";
    w.__snap.winner = "me";
    w.__push();
  });
  await expect(page.locator("#arena-overlay .story-sheet")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
}

/** Leave's fill, resolved through a canvas (Poster's colours can be oklch). */
const leaveFill = (page: Page) =>
  page.evaluate(() => {
    const el = document.querySelector<HTMLElement>("#story-leave")!;
    const c = document.createElement("canvas").getContext("2d")!;
    c.fillStyle = getComputedStyle(el).backgroundColor;
    c.fillRect(0, 0, 1, 1);
    return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3));
  });

for (const size of SIZES)
  test(`Leave goes back to the map the stage came from (${size.name})`, async ({
    browser,
  }, info) => {
    const page = await browser.newPage({
      viewport: { width: size.width, height: size.height },
    });
    const errors = await start(page, size);
    const stage = await playFromMap(page);
    expect(stage).toBe("c1-t4");
    await finish(page);
    // Leave stays red: leaving.
    const [r, g, b] = await leaveFill(page);
    expect(r).toBeGreaterThan(150);
    expect(r - Math.max(g, b)).toBeGreaterThan(60);
    await snap(page, info, `story-leave-results-${size.name}`);

    await page.locator("#story-leave").click();
    const map = page.locator(".wm-screen");
    // Out of the room first, then the map, on chapter 1's trail.
    await expect(map.locator('[data-wm-place="trail"]')).toBeVisible();
    expect(
      await page.evaluate(() =>
        document.body.classList.contains("battle-active"),
      ),
    ).toBe(false);
    await expect(map.locator(".wm-card .wm-kick")).toContainText("1");
    // The stop picked is the next to play (Continue's), with its Play.
    await expect(map.locator(".wm-stop.is-picked")).toHaveAttribute(
      "data-wm-stop",
      "c1-t4",
    );
    await expect(map.locator("[data-wm-play]")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await settle(page);
    expect(
      await layoutProblems(page, {
        inset: size.inset,
        phone: size.width < 1000,
      }),
    ).toEqual([]);
    await expectMarksWhole(page, `story map after Leave ${size.name}`);
    await snap(page, info, `story-leave-map-${size.name}`);

    // Back from the trail to the world, then out to PLAY, as it was opened.
    await map.locator("[data-wm-back]").click();
    await expect(map.locator('[data-wm-place="world"]')).toBeVisible();
    await map.locator("[data-wm-leave]").click();
    await expect(page.locator(".play-modes")).toBeVisible();
    expect(errors).toEqual([]);
    await page.close();
  });

test("a stage not started from the map leaves to the Lobby", async ({
  browser,
}) => {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = await start(page, SIZES[1]!);
  await expect
    .poll(() => page.evaluate(() => !!(window as any).__storyStage))
    .toBe(true);
  await page.evaluate(() => (window as any).__storyStage.start("c1-t2"));
  await pushUntilBattle(page);
  await finish(page);
  await page.locator("#story-leave").click();
  await expect(page.locator("#lobby-play")).toBeVisible();
  await page.waitForTimeout(300);
  await expect(page.locator(".wm-screen")).toHaveCount(0);
  expect(errors).toEqual([]);
  await page.close();
});
