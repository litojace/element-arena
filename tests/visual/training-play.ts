/** Playing the training match in the page, as a new player would. */
import { expect, type Page } from "@playwright/test";
import { trainingAction } from "../../packages/shared/src/training";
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

/** The loading cover gone, and the room's time running. */
export async function startTraining(page: Page) {
  const held = async () => (await lesson(page))?.held;
  await expect.poll(held, { timeout: 60_000 }).toBe(true);
  await expect.poll(held, { timeout: 90_000 }).toBe(false);
  await expect(page.locator(".training-guide.is-on")).toBeVisible();
}
/** The touch control a step waits for. */
export function controlOf(step: number): string {
  const action = trainingAction(step);
  const which =
    action === "basic"
      ? 'data-action="attack"'
      : action === "dash"
        ? 'data-action="dash"'
        : `data-skill="${action?.slice("skill".length)}"`;
  return `#mobile-controls .touch-buttons button[${which}]`;
}
/** One finger on the glass. */
export async function fingers(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", at?: Point) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: at ? [{ ...at, id: 1 }] : [],
    });
  return {
    down: (at: Point) => send("touchStart", at),
    move: (at: Point) => send("touchMove", at),
    up: () => send("touchEnd"),
  };
}
type Hand = Awaited<ReturnType<typeof fingers>>;

/** The joystick, slid until the spot is reached. */
export async function walkToTheSpot(page: Page, hand: Hand) {
  const stick = await middle(page, "#mobile-controls .joystick");
  await hand.down(stick);
  await hand.move({ x: stick.x + 45, y: stick.y });
  await expect
    .poll(async () => (await lesson(page))?.step, { intervals: [60] })
    .toBe(1);
  await hand.up();
}
/** The lit control of `step`, pressed until the next step comes: the basic
 *  attack is held, the rest are tapped. */
export async function pressStep(page: Page, hand: Hand, step: number) {
  await hand.down(await middle(page, controlOf(step)));
  if (step > 1) await hand.up();
  await expect
    .poll(async () => (await lesson(page))?.step, { timeout: 30_000 })
    .toBeGreaterThan(step);
  if (step === 1) await hand.up();
}
/** A thumb that goes on hammering as the results come up: four quick presses
 *  of `button` in the very frame it shows, however slow this machine is. */
export const hammerWhenItShows = (page: Page, button: string) =>
  page.evaluate((button) => {
    const w = window as any;
    w.__hammered = 0;
    const look = () => {
      const at = document.querySelector<HTMLElement>(button);
      if (!at) return void requestAnimationFrame(look);
      for (let tap = 0; tap < 4; tap++) {
        at.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
        at.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
        w.__hammered++;
      }
    };
    look();
  }, button);
/** The fight is over. */
export const finished = (page: Page) =>
  expect
    .poll(async () => (await lesson(page))?.phase, { timeout: 60_000 })
    .toBe("finished");

interface Point {
  x: number;
  y: number;
}
