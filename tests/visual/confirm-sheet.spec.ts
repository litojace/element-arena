import { expect, test, type Browser, type Page } from "@playwright/test";
import { openLobby } from "./helpers";
import { settled } from "./ui-checks";

// The sheet every confirmation shares (askConfirm, ui/hub-panel.ts), over a
// text field and a tile that fills the screen: what takes the focus, and
// where the taps go.
const SHEET = "[data-ui-confirm] .ui-modal";

async function openSheet(browser: Browser, touch: boolean) {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: touch,
    hasTouch: touch,
  });
  const page = await context.newPage();
  await openLobby(page);
  await page.evaluate(async () => {
    const w = window as any;
    const ui = await import("/ui-kit.ts" as string);
    const under = document.createElement("div");
    under.id = "under";
    under.style.cssText = "position:fixed;inset:0;z-index:50;display:grid";
    under.innerHTML = `<input id="typed" /><button id="tile">Tile</button>`;
    document.body.append(under);
    w.__tileTaps = 0;
    under
      .querySelector("#tile")!
      .addEventListener("click", () => w.__tileTaps++);
    w.__answers = [];
    // Under the sheet, over the Lobby.
    w.__ask = () => {
      void ui.demoConfirm().then((a: boolean) => w.__answers.push(a));
      const scrim = document.querySelector("[data-ui-confirm]")!;
      under.style.zIndex = `${Number(getComputedStyle(scrim).zIndex) - 1}`;
    };
  });
  // Typed, then the keyboard's own Go: a phone sends it as Enter.
  await page.locator("#typed").fill("Nova");
  await page.locator("#typed").press("Enter");
  await page.evaluate(() => (window as any).__ask());
  await expect(page.locator(SHEET)).toBeVisible();
  await settled(page, SHEET);
  return { context, page };
}
/** What of the sheet, itself included, shows the keyboard's focus ring. */
const ringed = (page: Page) =>
  page.locator(SHEET).evaluate((sheet) =>
    [sheet, ...Array.from(sheet.querySelectorAll("*"))]
      .filter((e) => {
        const { outlineStyle, outlineWidth } = getComputedStyle(e);
        return outlineStyle !== "none" && parseFloat(outlineWidth) > 0;
      })
      .map((e) => e.textContent),
  );

test("on a touch screen a confirmation shows no focus ring after typing", async ({
  browser,
}) => {
  const { context, page } = await openSheet(browser, true);
  try {
    expect(await ringed(page)).toEqual([]);
    await expect(page.locator(SHEET)).toBeFocused();
    // A keyboard joined to a tablet still finds its way, ring and all.
    await page.keyboard.press("Tab");
    await expect(page.locator(`${SHEET} [data-ui-cancel]`)).toBeFocused();
    expect(await ringed(page)).toHaveLength(1);
  } finally {
    await context.close();
  }
});

test("with a keyboard a confirmation's answer has the focus, and its ring", async ({
  browser,
}) => {
  const { context, page } = await openSheet(browser, false);
  try {
    await expect(page.locator(`${SHEET} [data-ui-confirm-ok]`)).toBeFocused();
    expect(await ringed(page)).toHaveLength(1);
  } finally {
    await context.close();
  }
});

test("a double tap on a confirmation answers once and opens nothing behind it", async ({
  browser,
}) => {
  const { context, page } = await openSheet(browser, true);
  try {
    const ok = await page
      .locator(`${SHEET} [data-ui-confirm-ok]`)
      .boundingBox();
    const [x, y] = [ok!.x + ok!.width / 2, ok!.y + ok!.height / 2];
    // Both taps in one task: the second lands while the sheet is leaving,
    // however slow the machine.
    await page.evaluate(
      ([x, y]) => {
        for (let tap = 0; tap < 2; tap++)
          (document.elementFromPoint(x, y) as HTMLElement).click();
      },
      [x, y],
    );
    await expect(page.locator(".ui-modal")).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).__answers)).toEqual([
      true,
    ]);
    expect(await page.evaluate(() => (window as any).__tileTaps)).toBe(0);
    // Gone, it lets taps through again.
    await page.touchscreen.tap(x, y);
    await expect
      .poll(() => page.evaluate(() => (window as any).__tileTaps))
      .toBe(1);
  } finally {
    await context.close();
  }
});
