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
  resultsTakePresses,
} from "./helpers";
import { ALL_READ, comicsRead } from "./story-comics-read";
import { pickStop } from "./story-trail-open";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import {
  nextStop,
  restingStop,
  stopId,
  trailStops,
} from "../../apps/client/src/story/world/world-model";

/*
 * A story stage's results, the way back (results/end/story-end.ts: Continue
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
/** Chapter 1's stops in a state, every comic read. */
const stopsOf = (state: typeof STATE) =>
  trailStops(
    STORY_CHAPTERS[0]!,
    state.chapters.find((c) => c.id === "c1")!,
    ALL_READ,
  );
/** The stop Continue plays next in a state: the stop the map picks. */
function nextOf(state: typeof STATE) {
  const next = nextStop(stopsOf(state));
  return next ? stopId(next) : null;
}
const AFTER_WIN = nextOf(SAVED)!;

/** The Lobby, with a story state to load and a room the stage takes. */
async function start(page: Page, size: Size, story = STATE) {
  await skipTour(page);
  await comicsRead(page);
  await page.addInitScript((state) => {
    (window as any).__story = state;
    localStorage.setItem("ea-locale", "en");
  }, story);
  const errors = await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("pvp", { mode: "ffa", phase: "playing" });
    const reply = w.__reply;
    w.__reply = (ev: string, data: any) => {
      if (ev !== "story-stage") return reply(ev, data);
      w.__snap.story = {
        stageId: data.stageId,
        encore: !!data.encore,
      };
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

/** PLAY → Story → chapter 1's trail: this stop's button, into the fight. */
async function playStop(page: Page, id: string, button: "play" | "encore") {
  await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
  await page.locator(".wm-screen [data-wm-trail]").click();
  await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
    timeout: 15_000,
  });
  await pickStop(page, id);
  await page.locator(`.wm-card [data-wm-${button}="${id}"]`).click();
  await expect(page.locator(".wm-screen")).toHaveCount(0);
  await pushUntilBattle(page);
}

/** The fight over (won, or lost to a bot): its story results on the overlay. */
async function finish(page: Page, won = true) {
  await page.evaluate((won) => {
    const w = window as any;
    w.__snap.phase = "finished";
    w.__snap.winner = won ? "me" : "bot";
    w.__push();
  }, won);
  await expect(page.locator("#arena-overlay .rx")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
}

/** The server's `story-result` for this room (story-finish.ts). */
const tell = (page: Page, result: unknown) =>
  page.evaluate((r) => (window as any).__sock.fire("story-result", r), result);
const won = (
  stageId: string,
  status: "saving" | "saved" | "unavailable",
  encore = false,
) => ({
  stageId,
  encore,
  status,
  stars: 1,
  seconds: 83,
  ...(status === "saved"
    ? { recorded: { stars: 1, added: 1, encore, paid: [] } }
    : {}),
});

/** Stars lit on a stop of the trail. */
const litOn = (page: Page, stop: string) =>
  page
    .locator(`.wm-screen .wm-stop[data-wm-stop="${stop}"] .wm-star.is-lit`)
    .count();

/** A button's fill, resolved through a canvas (Poster's colours can be oklch). */
const fillOf = (page: Page, button: string) =>
  page.evaluate((button) => {
    const el = document.querySelector<HTMLElement>(button)!;
    const c = document.createElement("canvas").getContext("2d")!;
    c.fillStyle = getComputedStyle(el).backgroundColor;
    c.fillRect(0, 0, 1, 1);
    return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3));
  }, button);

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
    await tell(page, won("c1-t4", "saving"));
    // Won, the way on is Continue, the gold one; nothing to leave.
    await expect(page.locator(".rx-go #story-continue")).toBeVisible();
    await expect(page.locator("#story-leave")).toHaveCount(0);
    await snap(page, info, `story-leave-results-${size.name}`);

    await resultsTakePresses(page);
    await page.locator("#story-continue").click();
    const map = page.locator(".wm-screen");
    // Still saving: Continue waits on the sheet, so the map can't read the
    // stars from before the save.
    await page.waitForTimeout(400);
    await expect(map).toHaveCount(0);
    await expect(page.locator("#arena-overlay .rx")).toBeVisible();
    // The save lands: the server's state has the stage, then "saved".
    await page.evaluate((saved) => ((window as any).__story = saved), SAVED);
    await tell(page, won("c1-t4", "saved"));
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
  // Leave is red: leaving.
  const [r, g, b] = await fillOf(page, "#story-leave");
  expect(r).toBeGreaterThan(150);
  expect(r! - Math.max(g!, b!)).toBeGreaterThan(60);
  await resultsTakePresses(page);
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

for (const { name, won, button } of [
  { name: "goes on to", won: true, button: "#story-continue" },
  { name: "leaves to", won: false, button: "#story-leave" },
])
  test(`a stage not started from the map ${name} the Lobby`, async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
    });
    const errors = await start(page, SIZES[1]!);
    await expect
      .poll(() => page.evaluate(() => !!(window as any).__storyStage))
      .toBe(true);
    await page.evaluate(() => (window as any).__storyStage.start("c1-t2"));
    await pushUntilBattle(page);
    await finish(page, won);
    await resultsTakePresses(page);
    await page.locator(button).click();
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
  await tell(page, won("c1-t4", "saving"));
  await tell(page, won("c1-t4", "unavailable"));
  await expect(page.locator(".rx-status.is-error")).toBeVisible();
  await resultsTakePresses(page);
  await page.locator("#story-continue").click();
  // Long before SAVE_WAIT_MS, which a save that never answers takes.
  await expect(page.locator('.wm-screen [data-wm-place="trail"]')).toBeVisible({
    timeout: 4000,
  });
  expect(errors).toEqual([]);
  await page.close();
});

// The ends of the chapter (tests/unit/story-map-return.test.ts holds the
// same rule for every chapter there is).
const CHAPTER = STORY_CHAPTERS[0]!;
const MAINS = CHAPTER.stages.filter((s) => s.trail === "main");
const row = (id: string, encore = false) => ({
  id,
  stars: 7,
  bestSeconds: 60,
  clears: 1,
  encore,
});
const claimsOf = (rows: { id: string }[]) => rows.map((r) => `stage:${r.id}`);
const wonAll = (rows: ReturnType<typeof row>[]) =>
  stateOf(rows, claimsOf(rows));
const KEEPER = CHAPTER.finale;
const BEFORE_KEEPER = wonAll(
  MAINS.filter((s) => s.id !== KEEPER).map((s) => row(s.id)),
);
const KEEPER_WON = wonAll(MAINS.map((s) => row(s.id)));
const NO_ENCORE = wonAll(CHAPTER.stages.map((s) => row(s.id)));
const ENCORE_WON = wonAll(
  CHAPTER.stages.map((s) => row(s.id, s.id === "c1-t2")),
);
const ENDS = [
  {
    name: "the chapter's last stage: its side stage left to play",
    shot: "last-stage",
    stage: KEEPER,
    button: "play" as const,
    before: BEFORE_KEEPER,
    after: KEEPER_WON,
    picked: "c1-s2",
  },
  {
    name: "an Encore with nothing left to play: the end of its trail",
    shot: "encore",
    stage: "c1-t2",
    button: "encore" as const,
    before: NO_ENCORE,
    after: ENCORE_WON,
    picked: stopId(restingStop(stopsOf(ENCORE_WON))),
  },
];
for (const end of ENDS)
  test(`Continue after ${end.name}`, async ({ browser }, info) => {
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
    });
    const errors = await start(page, SIZES[0]!, end.before);
    await playStop(page, end.stage, end.button);
    await finish(page);
    await page.evaluate(
      (after) => ((window as any).__story = after),
      end.after,
    );
    await tell(page, won(end.stage, "saved", end.button === "encore"));
    await resultsTakePresses(page);
    await page.locator("#story-continue").click();
    const map = page.locator(".wm-screen");
    await expect(map.locator('[data-wm-place="trail"]')).toBeVisible();
    await expect(map.locator(".wm-card .wm-kick")).toContainText("1");
    await expect(map.locator(".wm-stop.is-picked")).toHaveAttribute(
      "data-wm-stop",
      end.picked,
    );
    // Its walk there over, the stop is on screen, clear of its card.
    await expect(map.locator(".wt-view[data-settled]")).toHaveCount(1, {
      timeout: 15_000,
    });
    await settle(page);
    const stop = (await map.locator(".wm-stop.is-picked").boundingBox())!;
    const card = (await map.locator(".wm-card").boundingBox())!;
    expect(stop.x, "the stop's left side").toBeGreaterThanOrEqual(0);
    expect(stop.x + stop.width, "its right side").toBeLessThanOrEqual(card.x);
    await snap(page, info, `story-leave-map-${end.shot}-667x375`);
    expect(errors).toEqual([]);
    await page.close();
  });
