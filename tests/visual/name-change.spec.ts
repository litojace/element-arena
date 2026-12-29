import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { settled, spills } from "./ui-checks";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// Changing your name costs coins after the free first time (docs/player-guide.md):
// the sheet that asks, free, at its price and with too few coins, in every
// language on the smallest phone and in English at the other sizes; then the
// coins in the top bar once it is paid.
const DAY = 86_400_000;
const PHONE = { width: 667, height: 375, phone: true, island: false };
const SIZES = [
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const CASES: { lang: Locale; size: Size }[] = [
  ...(["en", "vi", "es", "zh-Hans", "ja", "ko"] as const).map((lang) => ({
    lang,
    size: PHONE,
  })),
  ...SIZES.map((size) => ({ lang: "en" as const, size })),
];
/** 20 letters, the longest a name can be. */
const LONG = "Maximiliano Ferreira";

interface State {
  /** Days since the last change; null: never changed. */
  changedAgo: number | null;
  balance: number;
}
/** The Lobby with the player card open, for a player in this state. */
async function openCard(page: Page, lang: Locale, size: Size, state: State) {
  await page.addInitScript(
    ({ lang, state, day }) => {
      localStorage.setItem("ea-locale", lang);
      const w = window as any;
      const now = Date.now();
      const changed =
        state.changedAgo === null ? null : now - state.changedAgo * day;
      const iso = (ms: number) => new Date(ms).toISOString();
      w.__nameStatus = {
        changedAt: changed && iso(changed),
        nextAt: changed && iso(changed + 14 * day),
        now: iso(now),
        days: 14,
      };
      w.__economyPatch = { balance: state.balance };
    },
    { lang, state, day: DAY },
  );
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  // The name change, answered as migration 20261230100000 does (over the
  // harness's fake API, which wraps fetch as it loads).
  await page.evaluate((day) => {
    const w = window as any;
    const fetch = window.fetch.bind(window);
    w.__nameCalls = [];
    window.fetch = async (input, init) => {
      const url = String(input instanceof Request ? input.url : input);
      if (
        new URL(url, location.href).pathname !== "/api/account/name" ||
        init?.method !== "POST"
      )
        return fetch(input, init);
      const order = JSON.parse(String(init.body));
      w.__nameCalls.push(order);
      const json = (body: unknown, status = 200) =>
        new Response(JSON.stringify(body), {
          status,
          headers: { "Content-Type": "application/json" },
        });
      if (w.__refuseName) {
        // Changed on another device meanwhile: it costs now.
        w.__nameStatus = { ...w.__nameStatus, ...w.__refuseName };
        return json(
          {
            error: "That price has changed. Have another look before you buy.",
          },
          400,
        );
      }
      const now = Date.now();
      w.__nameStatus = {
        changedAt: new Date(now).toISOString(),
        nextAt: new Date(now + 14 * day).toISOString(),
        now: new Date(now).toISOString(),
        days: 14,
      };
      w.__accountPatch = { ...w.__accountPatch, displayName: order.name };
      const balance = w.__economyPatch.balance - order.price;
      w.__economyPatch = { ...w.__economyPatch, balance };
      return json({ ...w.__nameStatus, displayName: order.name, balance });
    };
  }, DAY);
  await page.click("#account-profile");
  await expect(page.locator(".profile-panel .pf-name-note")).not.toBeEmpty();
  return errors;
}
/** The form's two buttons: one size, the gold one with room round its label
 *  (1.1em of it on each side), and room left for the name typed. */
async function formFits(page: Page, what: string) {
  const form = await page.locator(".pf-name-form").evaluate((e) => {
    const [cancel, save] = Array.from(
      e.querySelectorAll<HTMLElement>(".pf-name-actions > .ui-btn"),
    );
    const box = save.getBoundingClientRect();
    const drawn = Array.from(save.children).filter(
      (c) => c.getBoundingClientRect().width,
    );
    const style = getComputedStyle(save);
    // What is drawn: an icon starts inside its box (the kit's negative
    // margin makes up for it), the last letter's spacing is empty.
    const left =
      drawn[0].getBoundingClientRect().left -
      parseFloat(getComputedStyle(drawn[0]).marginLeft);
    const right =
      drawn[drawn.length - 1].getBoundingClientRect().right -
      parseFloat(style.letterSpacing);
    // The gold block is drawn 4 px in on the left, 8 px on the right.
    const gold = [left - box.left - 4, box.right - 8 - right];
    return {
      apart: Math.abs(cancel.getBoundingClientRect().width - box.width),
      goldEm: Math.min(...gold) / parseFloat(style.fontSize),
      input: e.querySelector("input")!.getBoundingClientRect().width,
    };
  });
  expect(form.apart, `${what}: Cancel and Save, one width`).toBeLessThan(1);
  expect(form.goldEm, `${what}: gold round Save`).toBeGreaterThan(1.09);
  expect(form.input, `${what}: room to type`).toBeGreaterThanOrEqual(110);
}
async function ask(page: Page, name: string, look?: () => Promise<void>) {
  await page.locator("[data-profile-rename]").click();
  await page.locator("[data-profile-name-form] input").fill(name);
  if (look) await look();
  await page.keyboard.press("Enter");
  const sheet = page.locator("[data-ui-confirm] .ui-modal");
  await expect(sheet).toBeVisible();
  await settled(page, "[data-ui-confirm] .ui-modal");
  return sheet;
}
const inBrowser = (size: Size) => ({
  viewport: { width: size.width, height: size.height },
  isMobile: size.phone,
  hasTouch: size.phone,
  deviceScaleFactor: process.env.VISUAL_SHOTS ? 2 : 1,
});

const STATES = {
  free: { changedAgo: null, balance: 2340 },
  paid: { changedAgo: 20, balance: 2340 },
  short: { changedAgo: 20, balance: 660 },
} satisfies Record<string, State>;

for (const { lang, size } of CASES)
  test(`the name change sheet in ${lang} at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const m = MESSAGES[lang];
    for (const [what, state] of Object.entries(STATES)) {
      const context = await browser.newContext(inBrowser(size));
      try {
        const page = await context.newPage();
        const errors = await openCard(page, lang, size, state);
        const shot = `name-${what}-${lang}-${size.width}x${size.height}`;
        const row = page.locator(".pf-name-row");
        await row.scrollIntoViewIfNeeded();
        await snap(page, info, `${shot}-card`);
        const note = page.locator(".pf-name-row .pf-name-note");
        if (await note.isVisible())
          expect(
            await note.evaluate((e) => e.scrollWidth <= e.clientWidth),
            `${what}: the rule beside the name reads in full`,
          ).toBe(true);
        const sheet = await ask(page, LONG, async () => {
          await formFits(page, what);
          if (what === "free") await snap(page, info, `${shot}-form`);
        });
        await expectMarksWhole(page, shot);
        await snap(page, info, shot);
        const ok = sheet.locator("[data-ui-confirm-ok]");
        await expect(sheet).toContainText(LONG);
        await expect(sheet).toContainText(
          m["players.name.inDays"].replace("{days}", "14"),
        );
        await expect(ok).toContainText(
          what === "free" ? m["players.name.free"] : "1,000",
        );
        if (what === "short") {
          await expect(ok).toBeDisabled();
          await expect(sheet.locator(".pf-name-short")).toHaveText(
            m["fighters.pet.needCoins"].replace("{n}", "340"),
          );
          if (!size.phone)
            await expect(sheet.locator("[data-ui-cancel]")).toBeFocused();
        } else {
          await expect(ok).toBeEnabled();
          await expect(sheet.locator("dd.is-total")).toContainText(
            what === "free" ? "2,340" : "1,340",
          );
        }
        expect(
          await layoutProblems(page, {
            inset: size.island ? ISLAND : undefined,
            phone: size.phone,
          }),
          `${what}: layout`,
        ).toEqual([]);
        expect(
          await spills(page, "[data-ui-confirm] .ui-modal"),
          `${what}: spills`,
        ).toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    }
  });

test("a paid change takes the coins from the top bar at once, once", async ({
  browser,
}, info) => {
  test.setTimeout(150_000);
  const context = await browser.newContext(inBrowser(PHONE));
  try {
    const page = await context.newPage();
    const errors = await openCard(page, "en", PHONE, STATES.paid);
    const coins = page.locator("#account-coins");
    await expect(coins).toContainText("2,340");
    const sheet = await ask(page, "Nova");
    await sheet.locator("[data-ui-confirm-ok]").dblclick();
    // The second tap went nowhere: the card is still here, and says so.
    await expect(page.locator(".pf-name-message")).toContainText("Nova");
    await expect(coins).toContainText("1,340");
    expect(await page.evaluate(() => (window as any).__nameCalls)).toEqual([
      { name: "Nova", price: 1000 },
    ]);
    // Too early for another: the date, and no way to ask.
    await expect(page.locator("[data-profile-rename]")).toBeDisabled();
    await expect(page.locator(".pf-name-row .pf-name-note")).toContainText(
      /again in 1[34] d/,
    );
    await snap(page, info, "name-locked-en-667x375-card");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("a price that changed meanwhile is refused, said, and shown as it is now", async ({
  browser,
}) => {
  test.setTimeout(150_000);
  const context = await browser.newContext(inBrowser(PHONE));
  try {
    const page = await context.newPage();
    await openCard(page, "en", PHONE, STATES.free);
    await page.evaluate((day) => {
      (window as any).__refuseName = {
        changedAt: new Date(Date.now() - 20 * day).toISOString(),
      };
    }, DAY);
    const sheet = await ask(page, "Nova");
    await sheet.locator("[data-ui-confirm-ok]").click();
    await expect(page.locator(".pf-name-message")).toHaveText(
      "That price has changed. Have another look before you buy.",
    );
    // The form stays with the name typed; asking again shows the price now.
    await expect(async () => {
      await page.locator("[data-profile-name-form] input").press("Enter");
      const again = page.locator("[data-ui-confirm] [data-ui-confirm-ok]");
      await expect(again).toContainText("1,000", { timeout: 1000 });
    }).toPass();
  } finally {
    await context.close();
  }
});
