/** Playing the training match in the page, as a new player would. */
import { expect, type Page } from "@playwright/test";
import { openHub, skipTour } from "./helpers";

/** A new account whose first battle is the training, on the Lobby. */
export async function newPlayer(page: Page, { tour = false } = {}) {
  if (!tour) await skipTour(page);
  await page.addInitScript(() => {
    const w = window as any;
    w.__economyPatch = {
      journey: {
        xp: 0,
        recent: [],
        season: {
          id: "2026-10",
          xp: 0,
          week: "2026-W43",
          goals: {},
          completed: [],
        },
        unlocked: [],
      },
    };
    w.__accountPatch = { title: null, titleColor: null };
    w.__training ??= { result: null, due: true };
  });
  return openHub(page);
}
export const hostTraining = (page: Page, from = 0) =>
  page.evaluate(async (step) => {
    // (A name the page serves, not this file's: kept from the bundler.)
    const at = "/training-room.ts";
    (await import(/* @vite-ignore */ at)).hostTraining(step);
  }, from);

/** What the room says of the lesson now. */
export const lesson = (page: Page) =>
  page.evaluate(() => {
    const room = (window as any).__rooms?.arena;
    return room
      ? {
          ...room.snapshot().training,
          phase: room.phase as string,
          stopped: room.stopped as boolean,
          time: room.time as number,
        }
      : undefined;
  });
/** Until step `index` waits for its press, with the picture still. */
export async function untilStop(page: Page, index: number) {
  await expect
    .poll(
      async () => {
        const now = await lesson(page);
        return now && !now.held && now.waiting ? now.step : -1;
      },
      { timeout: 40_000, intervals: [60] },
    )
    .toBe(index);
  await expect(page.locator(".training-guide.is-dim")).toBeVisible();
}
/** The centre of an element, for a finger. */
export async function middle(page: Page, selector: string) {
  const at = (await page.locator(selector).first().boundingBox())!;
  return { x: at.x + at.width / 2, y: at.y + at.height / 2 };
}
