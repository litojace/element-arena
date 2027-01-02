import { expect, test, type Page } from "@playwright/test";

/**
 * The first loading screen's dawn sky (curtain/dawn-sky.ts,
 * docs/loading-screens.md): the boot page, the curtain and the airship of the
 * front door each have a copy of one sky, and only one of them is drawn at a
 * time but for the fade between the last two.
 */

/** Signed out, with the server's answer `healthMs` late. */
async function signedOut(page: Page, healthMs = 0) {
  await page.route(/\/stubs\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    const signedIn = "getSession: async () => ({ data: { session } }),";
    expect(body).toContain(signedIn);
    await route.fulfill({
      response,
      body: body.replace(
        signedIn,
        "getSession: async () => ({ data: { session: null } }),",
      ),
    });
  });
  await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: `${await response.text()}
const promptFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  if (new URL(String(input), location.href).pathname === "/api/health")
    await new Promise((resolve) => setTimeout(resolve, ${healthMs}));
  return promptFetch(input, init);
};`,
    });
  });
}

/** What one frame showed of each sky, and of the curtain. */
interface SkyFrame {
  boot: boolean;
  curtain: boolean;
  ship: boolean;
  leaving: boolean;
  opacity: number;
}

/** Notes every frame from the page's start in `__skies`. */
function watchSkies(page: Page) {
  return page.addInitScript(() => {
    const w = window as any;
    w.__skies = [];
    const drawn = (selector: string) => {
      const el = document.querySelector(selector);
      return !!el?.checkVisibility({ visibilityProperty: true });
    };
    const sample = () => {
      const curtain = document.querySelector("#server-startup");
      w.__skies.push({
        boot: drawn("#app-boot .dawn-heavens"),
        curtain: drawn("#server-startup .dawn-heavens"),
        ship: drawn(".deck-sky"),
        leaving: !!curtain?.classList.contains("is-leaving"),
        opacity: curtain ? Number(getComputedStyle(curtain).opacity) : 0,
      });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

async function frontDoorOpen(page: Page) {
  await expect(page.locator(".welcome-gate")).toBeVisible();
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 20_000,
  });
}

for (const healthMs of [0, 2500])
  test(`one sky is drawn at a time, and the curtain's is let go, server ${healthMs} ms late`, async ({
    page,
  }) => {
    await signedOut(page, healthMs);
    await watchSkies(page);
    await page.goto("/");
    await frontDoorOpen(page);
    const frames = (await page.evaluate(
      () => (window as any).__skies,
    )) as SkyFrame[];
    expect(frames.some((f) => f.curtain)).toBe(true);
    const twice = frames.filter(
      (f) => Number(f.boot) + Number(f.curtain) + Number(f.ship) > 1,
    );
    expect(twice.filter((f) => !f.leaving)).toEqual([]);
    // The curtain fades away over the ship, however late the server was.
    expect(
      frames.some((f) => f.leaving && f.opacity > 0 && f.opacity < 1),
    ).toBe(true);
    // Lifted: the airship's sky alone, and no picture of the curtain's left.
    await expect(page.locator(".deck-sky")).toBeVisible();
    await expect(page.locator(".dawn-sky")).toHaveCount(0);
    expect(
      await page.evaluate(() =>
        document.documentElement.hasAttribute("data-sky-covered"),
      ),
    ).toBe(false);
  });

test("the boot page shows its English line only when loading is slow", async ({
  page,
}) => {
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, () => {});
  void page.goto("/").catch(() => {});
  const line = page.locator("#app-boot p");
  await line.waitFor({ state: "attached" });
  const words = () =>
    line.evaluate((el) => ({
      opacity: Number(getComputedStyle(el).opacity),
      at: Number(el.getAnimations()[0]?.currentTime ?? Infinity),
    }));
  const first = await words();
  expect(first.at).toBeLessThan(4000);
  expect(first.opacity).toBe(0);
  await expect
    .poll(async () => (await words()).opacity, { timeout: 10_000 })
    .toBe(1);
});
