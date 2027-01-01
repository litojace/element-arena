import { expect, test, type Page } from "@playwright/test";
import {
  NO_PURCHASES,
  type AccountPurchases,
} from "../../packages/shared/src/account-purchases";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// A suspended player (screens/suspended-gate.ts): the welcome screen says so,
// and offers the one thing the server still lets them do, deleting the
// account. The fake server refuses everything else (harness/fake-api.ts,
// window.__suspended).
const suspend = (page: Page, owns: AccountPurchases = NO_PURCHASES) =>
  page.addInitScript((owns) => {
    (window as any).__suspended = { owns, deletes: [] };
  }, owns);
const deletes = (page: Page) =>
  page.evaluate(() => (window as any).__suspended.deletes);
const panel = (page: Page) => page.locator("#gate-auth");
const m = MESSAGES.en;

async function open(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/");
  await expect(panel(page).locator("[data-suspended]")).toBeVisible();
  await expect(page.locator("#server-startup")).toHaveCount(0);
  return errors;
}

test("a suspended player reads why they can't play, and can delete the account", async ({
  page,
}, info) => {
  await suspend(page);
  const errors = await open(page);
  await expect(panel(page).locator("h2")).toHaveText(
    m["front.suspended.title"],
  );
  await snap(page, info, "suspended-1440x900");
  // Nothing of the game opens beside it.
  await expect(page.locator("#lobby-play")).toHaveCount(0);
  await expect(page.locator("#account-profile")).toHaveCount(0);

  await panel(page).getByRole("button", { name: m["players.delete"] }).click();
  const form = panel(page).locator("[data-profile-delete-form]");
  const input = form.locator("input");
  await expect(input).toBeFocused();
  // The same words as on the player card.
  await expect(panel(page)).toContainText(m["players.delete.account"]);
  await snap(page, info, "suspended-delete-1440x900");
  await input.fill("delet");
  await page.keyboard.press("Enter");
  await expect(panel(page).getByRole("status").last()).toHaveText(
    "Type DELETE to delete your account.",
  );
  expect(await deletes(page)).toEqual([]);
  // Cancel goes back, with the button in hand.
  await form.getByRole("button", { name: m["players.cancel"] }).click();
  await expect(form).toHaveCount(0);
  await expect(
    panel(page).getByRole("button", { name: m["players.delete"] }),
  ).toBeFocused();

  await page.keyboard.press("Enter");
  await input.fill("delete");
  await page.keyboard.press("Enter");
  // Deleted: signed out, at the log-in form.
  await expect(page.locator(".auth-panel")).toBeVisible();
  expect(await deletes(page)).toEqual([{ confirm: true, coinsLost: false }]);
  expect(errors).toEqual([]);
});

for (const { what, owns, lines, told } of [
  {
    what: "the Founder pack",
    owns: { founder: true, coins: false },
    lines: [m["players.delete.purchases"]],
    told: { purchasesLost: true, coinsLost: false },
  },
  {
    what: "a coin pack",
    owns: { founder: false, coins: true },
    lines: [m["players.delete.boughtCoins"]],
    told: { coinsLost: true },
  },
])
  test(`${what} is named before it is lost: the server asks again`, async ({
    page,
  }) => {
    await suspend(page, owns);
    await open(page);
    await panel(page)
      .getByRole("button", { name: m["players.delete"] })
      .click();
    const input = panel(page).locator("[data-profile-delete-form] input");
    await input.fill("DELETE");
    await page.keyboard.press("Enter");
    await expect(panel(page).locator(".pf-delete-purchases")).toHaveText(lines);
    await expect(input).toBeFocused();
    // What was typed was for the first question: typed again for this one.
    await expect(input).toHaveValue("");
    await input.fill("DELETE");
    await page.keyboard.press("Enter");
    await expect(page.locator(".auth-panel")).toBeVisible();
    expect(await deletes(page)).toEqual([
      { confirm: true, coinsLost: false },
      { confirm: true, ...told },
    ]);
  });

test("another account: the log-in form comes back", async ({ page }) => {
  await suspend(page);
  await open(page);
  await panel(page)
    .getByRole("button", { name: m["front.otherAccount"] })
    .click();
  await expect(page.locator(".auth-panel")).toHaveAttribute(
    "data-mode",
    "login",
  );
});

test("suspended while playing: the Lobby goes, and the same screen comes", async ({
  page,
}) => {
  await openLobby(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__suspended = { deletes: [] };
    w.__sock.fire("access-revoked", {
      error: "This game account is suspended.",
    });
  });
  await expect(panel(page).locator("[data-suspended]")).toBeVisible();
  await expect(page.locator("#lobby-play")).toHaveCount(0);
  // The token refreshing, or the app back in front, leaves the form alone.
  await panel(page).getByRole("button", { name: m["players.delete"] }).click();
  const input = panel(page).locator("[data-profile-delete-form] input");
  await input.fill("DEL");
  await page.evaluate(() =>
    (window as any).__authChange("TOKEN_REFRESHED", {
      access_token: "fresh",
      refresh_token: "r",
      user: { id: "11111111-1111-4111-8111-111111111111", is_anonymous: false },
    }),
  );
  await page.waitForTimeout(300);
  await expect(input).toHaveValue("DEL");
});

const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
for (const lang of LANGS)
  test(`the suspended screen in ${lang} fits, closed and asking`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    for (const size of SIZES) {
      const at = `${lang}-${size.width}x${size.height}`;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
        // The fullest form: the account bought the Founder pack and coins.
        await suspend(page, { founder: true, coins: true });
        await open(page);
        if (size.island) await setInsets(page, ISLAND);
        const check = async (name: string) => {
          await settle(page);
          expect(
            await layoutProblems(page, { phone: size.phone }),
            `${at} ${name}`,
          ).toEqual([]);
          await expectMarksWhole(page, `${at} ${name}`);
          await snap(page, info, `suspended-${name}-${at}`);
        };
        await check("closed");
        await panel(page).locator("[data-gate-delete]").click();
        const input = panel(page).locator("[data-profile-delete-form] input");
        await input.fill("DELETE");
        await page.keyboard.press("Enter");
        await expect(panel(page).locator(".pf-delete-purchases")).toHaveText([
          MESSAGES[lang]["players.delete.purchases"],
          MESSAGES[lang]["players.delete.boughtCoins"],
        ]);
        await check("purchase");
        // The last button can be reached on the smallest phone.
        const submit = panel(page).locator('button[type="submit"]');
        await submit.scrollIntoViewIfNeeded();
        await expect(submit).toBeInViewport({ ratio: 0.95 });
      } finally {
        await context.close();
      }
    }
  });
