import { expect, test, type Page } from "@playwright/test";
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
        const up = document.body.classList.contains("lobby-active");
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
  // Longer than the profile itself waits for its extras (accounts.ts,
  // PROFILE_EXTRAS_MS, 4 s): only the Terms hold the Lobby back by then.
  await open(page, { agreed: null, slow: 4300 });
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  // The loading screen lifts for it: the panel needs the player.
  await expect(page.locator("#server-startup")).toHaveCount(0);
  await settle(page);
  await snap(page, info, "terms-flow-panel");
  // The Lobby never showed first, however slow the server's word was.
  expect(await early(page)).toBe(0);
  await page.locator("[data-terms-agree]").click();
  await expect(lobby(page)).toBeVisible({ timeout: 30_000 });
  expect(await yes(page)).toEqual([{ version: VERSION }]);
  await expect(panel(page)).toHaveCount(0);
});

test("a late word that nothing is due opens the Lobby", async ({ page }) => {
  await open(page, { agreed: VERSION, slow: 4300 });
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
