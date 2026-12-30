import { expect, test, type Page, type Locator } from "@playwright/test";
import { snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/**
 * Poster's front door (owner, 27 Nov 2026): one compact MENU keeps the five
 * tools, on the title and beside the sign-in form. The scene behind them:
 * welcome-deck.spec.ts.
 */
async function openTitle(page: Page, graphics = "high") {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript((level) => {
    (window as any).__showTitle = true;
    try {
      localStorage.setItem("ea-graphics", level);
      localStorage.setItem("ea-hub-scene", "lobby");
      localStorage.setItem(
        "arena-tour:11111111-1111-4111-8111-111111111111",
        "done",
      );
    } catch {
      /* No storage. */
    }
  }, graphics);
  await page.goto("/");
  await expect(page.locator("[data-title-card]")).toBeVisible({
    timeout: 30_000,
  });
  await expect(page.locator("#server-startup")).toHaveCount(0, {
    timeout: 60_000,
  });
  return errors;
}
async function connect(page: Page) {
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__sock.fire("connect"));
        return page.locator("#title-start").isEnabled();
      },
      { timeout: 20_000, intervals: [300, 800] },
    )
    .toBe(true);
}
/**
 * MENU is the front door's settings: a bare gear and word on the sky
 * (docs/ui-themes.md, "Bare icons"; owner, 28 Nov), no block behind it,
 * still a 44 px box to tap.
 */
async function expectBareMenu(menu: Locator) {
  const r = (await menu.boundingBox())!;
  expect(r.width).toBeGreaterThanOrEqual(44);
  expect(r.height).toBeGreaterThanOrEqual(44);
  expect(
    await menu.evaluate((b) => {
      const c = getComputedStyle(b);
      const icon = getComputedStyle(b.querySelector("svg")!);
      return {
        background: c.backgroundColor,
        border: c.borderTopWidth,
        shadow: c.boxShadow,
        iconEdge: icon.filter.includes("drop-shadow"),
        wordEdge: c.textShadow !== "none",
      };
    }),
  ).toEqual({
    background: "rgba(0, 0, 0, 0)",
    border: "0px",
    shadow: "none",
    iconEdge: true,
    wordEdge: true,
  });
}
/** The tool text must read against its own tile, not inherit the scene's cream outline. */
const toolContrast = (tool: Locator) =>
  tool.evaluate((button) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d")!;
    const luminance = (colour: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = colour;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data]
        .slice(0, 3)
        .map((value) => {
          const v = value / 255;
          return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const foreground = luminance(
      getComputedStyle(button.querySelector(":scope > span:last-child")!).color,
    );
    const background = luminance(getComputedStyle(button).backgroundColor);
    return (
      (Math.max(foreground, background) + 0.05) /
      (Math.min(foreground, background) + 0.05)
    );
  });

const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];

for (const size of SIZES)
  test(`Poster title at ${size.name}: compact MENU`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openTitle(page);
      await connect(page);
      // After the page has loaded: set on the blank page before it, the
      // inset was lost with it.
      if (size.island) await setInsets(page, ISLAND);

      // Five tools live behind one compact, finger-sized disclosure.
      const menu = page.locator(".quick-menu-trigger");
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await expectBareMenu(menu);
      await expect(page.locator(".title-quick")).toBeHidden();
      await menu.click();
      await expect(page.locator("[data-gate-quick]")).toHaveCount(5);
      for (const tool of await page.locator("[data-gate-quick]").all()) {
        const r = (await tool.boundingBox())!;
        expect(r.width).toBeGreaterThanOrEqual(44);
        expect(r.height).toBeGreaterThanOrEqual(44);
        expect(await toolContrast(tool)).toBeGreaterThanOrEqual(4.5);
      }
      await snap(page, info, `poster-tools-${size.name}`);
      await page.keyboard.press("Escape");

      await snap(page, info, `poster-title-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of SIZES)
  test(`Poster sign-in at ${size.name}: compact MENU`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      // Real signed-out app and auth forms, without a real account.
      await page.route("**/stubs.ts*", async (route) => {
        const response = await route.fetch();
        await route.fulfill({
          response,
          body: (await response.text()).replace(
            "getSession: async () => ({ data: { session } })",
            "getSession: async () => ({ data: { session: null } })",
          ),
        });
      });
      await page.goto("/");
      await expect(page.locator(".auth-panel")).toBeVisible();
      await expect(page.locator("#server-startup")).toHaveCount(0);
      // The island once the page is in (a blank page's inset goes with it).
      if (size.island) await setInsets(page, ISLAND);
      const menu = page.locator(".quick-menu-trigger");
      await expect(page.locator(".gate-quick")).toBeHidden();
      await expectBareMenu(menu);
      await menu.click();
      for (const tool of await page.locator("[data-gate-quick]").all()) {
        const r = (await tool.boundingBox())!;
        expect(r.width).toBeGreaterThanOrEqual(44);
        expect(r.height).toBeGreaterThanOrEqual(44);
        expect(await toolContrast(tool)).toBeGreaterThanOrEqual(4.5);
      }
      await page.keyboard.press("Escape");
      await snap(page, info, `poster-signin-${size.name}`);
    } finally {
      await context.close();
    }
  });
