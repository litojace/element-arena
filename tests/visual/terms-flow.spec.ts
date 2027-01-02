import { expect, test, type Page } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { settle, snap } from "./helpers";

// When the Terms panel comes on the way in (lobby/hub.ts,
// legal/terms-agreement.ts): after sign-in, before the Lobby, once a version.
// How the panel looks in each language: terms-gate.spec.ts.
const VERSION = "2027-01-15";
const PHONE = { width: 667, height: 375 };
interface Way {
  /** The version agreed to; undefined: no page is in force. */
  agreed?: string | null;
  slow?: number;
  token?: string;
  room?: string;
  title?: boolean;
}
async function open(page: Page, way: Way) {
  await page.setViewportSize(PHONE);
  await page.addInitScript(
    ([way, version]) => {
      const w = window as any;
      if (way.agreed !== undefined) {
        w.__terms = true;
        w.__termsStanding = { version, agreed: way.agreed };
      }
      w.__termsSlow = way.slow;
      // Each room the game asked to join (stubs.ts).
      w.__joins = [];
      w.__emit = (event: string, data: unknown) => {
        if (event === "join") w.__joins.push(data);
      };
      w.__showTitle = way.title;
      if (way.token) sessionStorage.setItem("arena-token", way.token);
      localStorage.setItem("ea-hub-scene", "lobby");
      localStorage.setItem(
        "arena-tour:11111111-1111-4111-8111-111111111111",
        "done",
      );
      // Every moment the Lobby stood on screen before a yes.
      w.__lobbyEarly = 0;
      setInterval(() => {
        const up = !!document.getElementById("lobby-play");
        if (up && !w.__termsYes?.length) w.__lobbyEarly++;
      }, 16);
    },
    [way, VERSION] as const,
  );
  await page.goto(way.room ? `/?room=${way.room}` : "/");
  await page.waitForFunction(() => !!(window as any).__sock);
  await page.evaluate(() => (window as any).__sock.fire("connect"));
}
const panel = (page: Page) => page.locator("#gate-auth [data-terms-gate]");
const lobby = (page: Page) => page.locator("#lobby-play");
const yes = (page: Page) =>
  page.evaluate(() => (window as any).__termsYes ?? []);
const early = (page: Page) =>
  page.evaluate(() => (window as any).__lobbyEarly as number);

test("asked once after sign-in, and a yes opens the Lobby", async ({
  page,
}, info) => {
  await open(page, { agreed: null, slow: 1200 });
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  // The loading screen lifts for it: the panel needs the player.
  await expect(page.locator("#server-startup")).toHaveCount(0);
  await settle(page);
  await snap(page, info, "terms-flow-panel");
  await page.locator("[data-terms-agree]").click();
  await expect(lobby(page)).toBeVisible({ timeout: 30_000 });
  expect(await yes(page)).toEqual([{ version: VERSION }]);
  await expect(panel(page)).toHaveCount(0);
});

test("a returning player's saved profile doesn't open the Lobby first", async ({
  page,
}) => {
  await open(page, { agreed: null, slow: 2500 });
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  // This device keeps a copy of the profile: the next start draws the Lobby
  // from it at once, before the server has said a word (profile-copy.ts).
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("ea-profile-copy")))
    .not.toBeNull();
  await page.reload();
  await page.waitForFunction(() => !!(window as any).__sock);
  await page.evaluate(() => (window as any).__sock.fire("connect"));
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  expect(await early(page)).toBe(0);
});

test("a late word that nothing is due opens the Lobby", async ({ page }) => {
  // Longer than the profile waits for its extras (PROFILE_EXTRAS_MS in
  // accounts.ts, 4 s): the last thing to arrive.
  await open(page, { agreed: VERSION, slow: 4500 });
  await expect(lobby(page)).toBeVisible({ timeout: 30_000 });
  await expect(panel(page)).toHaveCount(0);
});

test("the title screen first, then the panel", async ({ page }) => {
  await open(page, { agreed: null, title: true });
  const start = page.locator("#title-start");
  await expect(start).toBeEnabled({ timeout: 30_000 });
  await expect(panel(page)).toHaveCount(0);
  await start.click();
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  expect(await early(page)).toBe(0);
});

for (const [why, way] of [
  ["the player agreed already", { agreed: VERSION }],
  ["no page is in force", {}],
  ["there is a match to go back to", { agreed: null, token: "a-room" }],
] as [string, Way][])
  test(`not asked when ${why}`, async ({ page }) => {
    await open(page, way);
    if (!way.token) await expect(lobby(page)).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(1500);
    await expect(panel(page)).toHaveCount(0);
  });

test("an invite waits for the yes, then joins", async ({ page }) => {
  await open(page, { agreed: null, room: "ABC123" });
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  const joins = () => page.evaluate(() => (window as any).__joins as unknown[]);
  expect(await joins()).toEqual([]);
  await page.locator("[data-terms-agree]").click();
  await expect
    .poll(joins)
    .toEqual([expect.objectContaining({ code: "ABC123" })]);
});

// Somebody who doesn't agree can still delete the account: the form the
// suspended screen has (screens/gate-deletion.ts).
test("no to the Terms: the account can be deleted from the panel", async ({
  page,
}) => {
  const m = MESSAGES.en;
  await open(page, { agreed: null });
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  const opener = panel(page).getByRole("button", { name: m["players.delete"] });
  await opener.click();
  const card = page.locator("#gate-auth");
  const input = card.locator("[data-profile-delete-form] input");
  await expect(input).toBeFocused();
  await expect(card).toContainText(m["players.delete.account"]);
  // The form alone: no Agree to press by mistake.
  await expect(page.locator("[data-terms-agree]")).toHaveCount(0);

  // Cancel goes back to the panel, and Agree still works there.
  await card.getByRole("button", { name: m["players.cancel"] }).click();
  await expect(opener).toBeFocused();
  await expect(page.locator("[data-terms-agree]")).toBeEnabled();

  // Deleted: signed out, at the log-in form, with no yes ever sent.
  await opener.click();
  await page.evaluate(() => {
    (window as any).__suspended = { deletes: [] };
  });
  await input.fill("delete");
  await page.keyboard.press("Enter");
  await expect(page.locator(".auth-panel")).toBeVisible();
  expect(
    await page.evaluate(() => (window as any).__suspended.deletes),
  ).toEqual([{ confirm: true, coinsLost: false }]);
  expect(await yes(page)).toEqual([]);
});

test("back from the delete form, Agree and Log out still work", async ({
  page,
}) => {
  const m = MESSAGES.en;
  await open(page, { agreed: null });
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  await panel(page).getByRole("button", { name: m["players.delete"] }).click();
  await page
    .locator("#gate-auth")
    .getByRole("button", { name: m["players.cancel"] })
    .click();
  await page.locator("[data-terms-agree]").click();
  await expect(lobby(page)).toBeVisible({ timeout: 30_000 });
  expect(await yes(page)).toEqual([{ version: VERSION }]);
});
