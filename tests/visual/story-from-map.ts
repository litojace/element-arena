/**
 * A story stage the world map starts, its fight and its end, on the harness's
 * rooms: for what comes after it (story-leave-map.spec.ts, story-unlock.spec.ts).
 */
import { expect, type Page } from "@playwright/test";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  openHub,
  openPlayModes,
  pushUntilBattle,
  settle,
  skipTour,
} from "./helpers";
import { comicsRead } from "./story-comics-read";
import { setInsets, type Insets } from "./ui-measure";

export type Size = {
  name: string;
  width: number;
  height: number;
  inset?: Insets;
};
export const PLAYED = [
  { id: "c1-t1", stars: 7, bestSeconds: 61, clears: 2, encore: false },
  { id: "c1-t2", stars: 3, bestSeconds: 95, clears: 1, encore: false },
  { id: "c1-t3", stars: 1, bestSeconds: 140, clears: 1, encore: false },
];
export const CLAIMS = ["stage:c1-t1", "stage:c1-t2", "stage:c1-t3"];
export const stateOf = (stages: typeof PLAYED, claims: string[]) =>
  buildStoryState(
    { stages, claims },
    [{ chapter: "c1", released: true }],
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
/** Part way through chapter 1: Continue plays its fourth stage. */
export const STATE = stateOf(PLAYED, CLAIMS);
/** After the fourth stage is won with its first star, as the server saves it. */
export const SAVED = stateOf(
  [
    ...PLAYED,
    { id: "c1-t4", stars: 1, bestSeconds: 83, clears: 1, encore: false },
  ],
  [...CLAIMS, "stage:c1-t4"],
);
/** The Lobby, with a story state to load and a room the stage takes. */
export async function start(page: Page, size: Size, story = STATE) {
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
export async function playFromMap(page: Page) {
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
export async function finish(page: Page, won = true) {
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
export const tell = (page: Page, result: unknown) =>
  page.evaluate((r) => (window as any).__sock.fire("story-result", r), result);
export const won = (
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
