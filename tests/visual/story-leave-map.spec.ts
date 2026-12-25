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
import { ALL_READ, comicsRead } from "./story-comics-read";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import {
  nextStop,
  stopId,
  trailStops,
} from "../../apps/client/src/story/world/world-model";

/*
 * A story stage's results, the way back (story/story-results.ts: Continue
 * after a win, Leave after a loss): a stage the
 * world map started goes back to that map (story/world/map-return.ts), on
 * its chapter's trail, its Back still to PLAY; a stage started any other
 * way (the dev tool) goes to the Lobby. Continue waits on
 * its sheet until the save ends (the server sends "saving", then "saved"),
 * so the map shows the new stars and picks the next stop; here the fake
 * server's saved state (window.__story) is swapped in with its "saved". The harness's rooms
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

const PLAYED = [
  { id: "c1-t1", stars: 7, bestSeconds: 61, clears: 2, encore: false },
  { id: "c1-t2", stars: 3, bestSeconds: 95, clears: 1, encore: false },
  { id: "c1-t3", stars: 1, bestSeconds: 140, clears: 1, encore: false },
];
const CLAIMS = ["stage:c1-t1", "stage:c1-t2", "stage:c1-t3"];
const stateOf = (stages: typeof PLAYED, claims: string[]) =>
  buildStoryState(
    { stages, claims },
    [{ chapter: "c1", released: true }],
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
/** Part way through chapter 1: Continue plays its fourth stage. */
const STATE = stateOf(PLAYED, CLAIMS);
/** After the fourth stage is won with its first star, as the server saves it. */
const SAVED = stateOf(
  [
    ...PLAYED,
    { id: "c1-t4", stars: 1, bestSeconds: 83, clears: 1, encore: false },
  ],
  [...CLAIMS, "stage:c1-t4"],
);
/** The stop Continue plays next in a state: the stop the map picks. */
function nextOf(state: typeof STATE) {
  const c1 = state.chapters.find((c) => c.id === "c1")!;
  const next = nextStop(trailStops(STORY_CHAPTERS[0]!, c1, ALL_READ));
  return next ? stopId(next) : null;
}
const AFTER_WIN = nextOf(SAVED)!;

/** The Lobby, with a story state to load and a room the stage takes. */
async function start(page: Page, size: Size) {
  await skipTour(page);
  await comicsRead(page);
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

/** The fight over (won, or lost to a bot): its story results on the overlay. */
async function finish(page: Page, won = true) {
  await page.evaluate((won) => {
    const w = window as any;
    w.__snap.phase = "finished";
    w.__snap.winner = won ? "me" : "bot";
    w.__push();
  }, won);
  await expect(page.locator("#arena-overlay .story-sheet")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
}

/** The server's `story-result` for this room (story-finish.ts). */
const tell = (page: Page, result: unknown) =>
  page.evaluate((r) => (window as any).__sock.fire("story-result", r), result);
const won4 = (status: "saving" | "saved" | "unavailable") => ({
  stageId: "c1-t4",
  encore: false,
  status,
  stars: 1,
  seconds: 83,
  ...(status === "saved"
    ? { recorded: { stars: 1, added: 1, encore: false, paid: [] } }
    : {}),
});

/** Stars lit on a stop of the trail. */
const litOn = (page: Page, stop: string) =>
  page
    .locator(`.wm-screen .wm-stop[data-wm-stop="${stop}"] .wm-star.is-lit`)
    .count();

for (const size of SIZES)
  test(`Continue goes back to the map the stage came from (${size.name})`, async ({
    browser,
  }, info) => {
    const page = await browser.newPage({
      viewport: { width: size.width, height: size.height },
    });
    const errors = await start(page, size);
    const stage = await playFromMap(page);
    expect(stage).toBe("c1-t4");
    await finish(page);
    await tell(page, won4("saving"));
    await snap(page, info, `story-leave-results-${size.name}`);

    await page.locator("#story-continue").click();
    const map = page.locator(".wm-screen");
    // Still saving: Continue waits on the sheet, so the map can't read the
    // stars from before the save.
    await page.waitForTimeout(400);
    await expect(map).toHaveCount(0);
    await expect(page.locator("#arena-overlay .story-sheet")).toBeVisible();
    // The save lands: the server's state has the stage, then "saved".
    await page.evaluate((saved) => ((window as any).__story = saved), SAVED);
    await tell(page, won4("saved"));
    // Out of the room first, then the map, on chapter 1's trail.
    await expect(map.locator('[data-wm-place="trail"]')).toBeVisible();
    expect(
      await page.evaluate(() =>
        document.body.classList.contains("battle-active"),
      ),
    ).toBe(false);
    await expect(map.locator(".wm-card .wm-kick")).toContainText("1");
    // The stop picked is the next to play (the map's Continue), not the one just
    // won, which shows its new star.
    expect(AFTER_WIN).not.toBe("c1-t4");
    await expect(map.locator(".wm-stop.is-picked")).toHaveAttribute(
      "data-wm-stop",
      AFTER_WIN,
    );
    expect(await litOn(page, "c1-t4")).toBe(1);
    await expect(map.locator("[data-wm-play]")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await settle(page);
    expect(
      await layoutProblems(page, {
        inset: size.inset,
        phone: size.width < 1000,
      }),
    ).toEqual([]);
    await expectMarksWhole(page, `story map after Continue ${size.name}`);
    await snap(page, info, `story-leave-map-${size.name}`);

    // Back from the trail to the world, then out to PLAY, as it was opened.
    await map.locator("[data-wm-back]").click();
    await expect(map.locator('[data-wm-place="world"]')).toBeVisible();
    await map.locator("[data-wm-leave]").click();
    await expect(page.locator(".play-modes")).toBeVisible();
    expect(errors).toEqual([]);
    await page.close();
  });

test("after a loss, Leave goes to the map with the same stage picked", async ({
  browser,
}, info) => {
  const page = await browser.newPage({ viewport: { width: 667, height: 375 } });
  const errors = await start(page, SIZES[0]!);
  expect(await playFromMap(page)).toBe("c1-t4");
  await finish(page, false);
  await tell(page, {
    stageId: "c1-t4",
    encore: false,
    status: "lost",
    stars: 0,
    seconds: 40,
  });
  await page.locator("#story-leave").click();
  const map = page.locator(".wm-screen");
  await expect(map.locator('[data-wm-place="trail"]')).toBeVisible();
  await expect(map.locator(".wm-stop.is-picked")).toHaveAttribute(
    "data-wm-stop",
    "c1-t4",
  );
  expect(await litOn(page, "c1-t4")).toBe(0);
  await settle(page);
  await snap(page, info, "story-leave-map-after-loss-667x375");
  expect(errors).toEqual([]);
  await page.close();
});

test("a stage not started from the map goes on to the Lobby", async ({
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
  await page.locator("#story-continue").click();
  await expect(page.locator("#lobby-play")).toBeVisible();
  await page.waitForTimeout(300);
  await expect(page.locator(".wm-screen")).toHaveCount(0);
  expect(errors).toEqual([]);
  await page.close();
});

// The save that fails says so, and Continue doesn't wait for it: the map
// opens at once, as the server has it.
test("Continue goes on when the stars couldn't be saved", async ({
  browser,
}) => {
  const page = await browser.newPage({ viewport: { width: 667, height: 375 } });
  const errors = await start(page, SIZES[0]!);
  await playFromMap(page);
  await finish(page);
  await tell(page, won4("saving"));
  await tell(page, won4("unavailable"));
  await expect(page.locator(".story-save.is-error")).toBeVisible();
  await page.locator("#story-continue").click();
  // Long before SAVE_WAIT_MS, which a save that never answers takes.
  await expect(page.locator('.wm-screen [data-wm-place="trail"]')).toBeVisible({
    timeout: 4000,
  });
  expect(errors).toEqual([]);
  await page.close();
});
