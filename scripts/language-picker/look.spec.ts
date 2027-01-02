import { expect, test } from "@playwright/test";
import { settle } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { connected, open } from "./open";

/**
 * The front door's language field, closed and with its list open, from the
 * real screens: SHOTS=<folder> npx playwright test
 * --config scripts/language-picker/playwright.config.ts
 */
const OUT = process.env.SHOTS ?? "test-results/language-picker";
const SIZES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, island: true },
  { name: "ipad-1180x820", width: 1180, height: 820 },
  { name: "desktop-1440x900", width: 1440, height: 900, mouse: true },
];
const SHOTS = [
  ...SIZES.flatMap((size) =>
    (["vi", "en"] as const).map((lang) => ({ size, lang })),
  ),
  { size: SIZES[0]!, lang: "es" as const },
  { size: SIZES[0]!, lang: "ja" as const },
];

for (const { size, lang } of SHOTS)
  for (const screen of ["sign-in", "title"] as const)
    test(`${screen} ${size.name} ${lang}`, async ({ browser }) => {
      const phone = !("mouse" in size);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
        deviceScaleFactor: 2,
      });
      try {
        const page = await context.newPage();
        await open(page, screen, lang);
        if ("island" in size) await setInsets(page, ISLAND);
        if (screen === "title") await connected(page);
        await settle(page);
        const shot = (state: string) =>
          page.screenshot({
            path: `${OUT}/${screen}-${size.name}-${lang}-${state}.png`,
          });
        await shot("closed");
        await page.locator("#gate-language").click();
        await expect(page.locator("#dialog .lang-list")).toBeVisible();
        await settle(page);
        await shot("open");
      } finally {
        await context.close();
      }
    });
