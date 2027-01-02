import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
} from "./helpers";
import {
  fingers,
  flickStick,
  letStickGo,
  middle,
  pushStick,
} from "./training-play";

/**
 * The match's own buttons under a second finger (input/press-on-lift.ts):
 * the chat, its lines, the gear and the way out answer while the other thumb
 * holds the joystick, and right after it flicked off it. A phone gives no
 * click in either case. Each press counts once.
 */
async function teamBattle(browser: Browser) {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const errors = await openHub(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__room("pvp", { mode: "teams", phase: "playing" });
    w.__sent = [];
    const before = w.__emit;
    w.__emit = (ev: string, data: unknown) => {
      if (ev === "chat-send") w.__sent.push(data);
      before?.(ev, data);
    };
    w.__clicks = 0;
    addEventListener("click", () => w.__clicks++, true);
  });
  await openPlayPanel(page);
  await pickRoomMode(page, "teams");
  await createRoom(page);
  await pushUntilBattle(page);
  return { page, errors, hand: await fingers(page) };
}
type Hand = Awaited<ReturnType<typeof fingers>>;

async function press(page: Page, hand: Hand, button: string) {
  await tapAt(hand, await middle(page, button));
}
async function tapAt(hand: Hand, at: { x: number; y: number }) {
  await hand.down(at);
  await hand.up();
}
/** `press` makes one click of `button`, no more. */
async function clicksOnce(page: Page, button: string, press: () => unknown) {
  await page.evaluate(() => void ((window as any).__clicks = 0));
  await press();
  // (Long enough for a click of the phone's own to come as well.)
  await page.waitForTimeout(150);
  expect(
    await page.evaluate(() => (window as any).__clicks),
    `${button}: one press, one click`,
  ).toBe(1);
}
const closeSettings = async (page: Page) => {
  await page.locator("#dialog [data-ui-close], #dialog .close").first().tap();
  await expect(page.locator("#dialog")).toBeHidden();
};
const CHAT = "#battle-chat",
  LINE = "#battle-chat-grid [data-battle-quick]",
  GEAR = "#battle-menu";

test("the chat, a line of it and the gear answer while the other thumb holds the stick", async ({
  browser,
}) => {
  const { page, errors, hand } = await teamBattle(browser);
  const grid = page.locator("#battle-chat-grid");
  await pushStick(page, hand, 0);
  const once = (button: string) =>
    clicksOnce(page, button, () => press(page, hand, button));
  await once(CHAT);
  await expect(grid).toBeVisible();
  await once(LINE);
  await expect(grid).toBeHidden();
  expect(await page.evaluate(() => (window as any).__sent)).toHaveLength(1);
  await once(GEAR);
  await expect(page.locator("#dialog")).toBeVisible();
  // The way out, in the settings, with that thumb still down.
  await once("#exit-room");
  await letStickGo(hand);
  expect(errors).toEqual([]);
  await page.context().close();
});

test("the chat and the gear answer right after a flick off the stick", async ({
  browser,
}) => {
  const { page, errors, hand } = await teamBattle(browser);
  const once = async (button: string) => {
    const at = await middle(page, button);
    await flickStick(page, hand, 0);
    await clicksOnce(page, button, () => tapAt(hand, at));
  };
  await once(CHAT);
  await expect(page.locator("#battle-chat-grid")).toBeVisible();
  await once(GEAR);
  await expect(page.locator("#dialog")).toBeVisible();
  await closeSettings(page);
  expect(errors).toEqual([]);
  await page.context().close();
});

test("a finger that slides off the gear, or drags over it, presses nothing", async ({
  browser,
}) => {
  const { page, hand } = await teamBattle(browser);
  const gear = await middle(page, "#battle-menu");
  await hand.down(gear);
  await hand.move({ x: gear.x - 120, y: gear.y + 60 });
  await hand.up();
  await hand.down({ x: gear.x - 16, y: gear.y });
  await hand.move({ x: gear.x + 8, y: gear.y });
  await hand.up();
  await page.waitForTimeout(300);
  await expect(page.locator("#dialog")).toBeHidden();
  await page.context().close();
});

test("where the phone makes its click as well, a press still counts once", async ({
  browser,
}) => {
  const { page, hand } = await teamBattle(browser);
  // The lift says it can't be called off, yet its click comes: Chromium makes
  // one for a lone finger.
  await page.evaluate(() => {
    const w = window as any;
    w.__own = 0;
    Object.defineProperty(TouchEvent.prototype, "cancelable", {
      get: () => false,
    });
    // (Before the one that drops it: it was there first.)
    addEventListener("click", (e) => void (w.__own += +e.isTrusted), true);
  });
  // (Said at once; the grid itself takes a moment to fade.)
  const chat = page.locator(CHAT);
  await press(page, hand, CHAT);
  await expect.poll(() => page.evaluate(() => (window as any).__own)).toBe(1);
  // Open: a second click would have closed it again.
  await expect(chat).toHaveAttribute("aria-expanded", "true");
  await press(page, hand, CHAT);
  await expect.poll(() => page.evaluate(() => (window as any).__own)).toBe(2);
  await expect(chat).toHaveAttribute("aria-expanded", "false");
  await page.context().close();
});

test("keys and a screen reader press them too, also right after a finger", async ({
  browser,
}) => {
  const { page, hand } = await teamBattle(browser);
  const chat = page.locator(CHAT);
  // A lift that waits for a click to drop must not take a key's.
  await page.evaluate(() =>
    Object.defineProperty(TouchEvent.prototype, "cancelable", {
      get: () => false,
    }),
  );
  await pushStick(page, hand, 0);
  await press(page, hand, CHAT);
  await expect(chat).toHaveAttribute("aria-expanded", "true");
  await chat.focus();
  await page.keyboard.press("Enter");
  await expect(chat).toHaveAttribute("aria-expanded", "false");
  // A screen reader's press: a click with no pointer.
  await chat.evaluate((button: HTMLElement) => button.click());
  await expect(chat).toHaveAttribute("aria-expanded", "true");
  await letStickGo(hand);
  await page.locator(GEAR).evaluate((gear: HTMLElement) => gear.click());
  await expect(page.locator("#dialog")).toBeVisible();
  await page.context().close();
});
