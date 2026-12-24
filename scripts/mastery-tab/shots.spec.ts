import { test } from "@playwright/test";
import { settle } from "../../tests/visual/helpers";
import {
  MASTERY_PLAYERS,
  openMasteryTab,
} from "../../tests/visual/mastery-players";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";

const OUT = process.env.OUT ?? "test-results/mastery-tab";
const only = (list: string | undefined, name: string) =>
  !list || list.split(",").includes(name);
const TOUCH = [
  { name: "667", width: 667, height: 375 },
  { name: "844", width: 844, height: 390 },
  { name: "1024", width: 1024, height: 768 },
  { name: "1180", width: 1180, height: 820 },
  // Last: the inset stays on.
  { name: "852i", width: 852, height: 393, island: true },
];
const DESKTOP = [{ name: "1440", width: 1440, height: 900, island: false }];

/** One page per player and kind of device; it is resized for each picture. */
for (const [device, all] of Object.entries({ TOUCH, DESKTOP }))
  for (const who of MASTERY_PLAYERS) {
    const sizes = all.filter((s) => only(process.env.SIZE, s.name));
    if (!sizes.length || !only(process.env.WHO, who)) continue;
    test(`mastery ${device} ${who}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: sizes[0].width, height: sizes[0].height },
        deviceScaleFactor: 2,
        isMobile: device === "TOUCH",
        hasTouch: device === "TOUCH",
      });
      const page = await context.newPage();
      const lang = process.env.LANG_ID;
      if (lang)
        await page.addInitScript((id) => {
          localStorage.setItem("ea-locale", id);
        }, lang);
      await openMasteryTab(page, who);
      for (const size of sizes) {
        await page.setViewportSize({ width: size.width, height: size.height });
        if (size.island) await setInsets(page, ISLAND);
        for (const dir of (process.env.DIR ?? "a,b,wide").split(",")) {
          await page.evaluate((d) => {
            history.replaceState(null, "", `?mastery=${d}`);
          }, dir);
          const tab = (id: string) =>
            page.locator(`[data-ui-profile-tab="${id}"]`).click();
          await tab("overview");
          await tab("mastery");
          await settle(page);
          const name = `${OUT}/${dir}-${size.name}-${who}`;
          await page.screenshot({ path: `${name}.png` });
          const pick = page.locator(
            dir !== "b"
              ? '.ms-tile[data-mastery-fighter="cindrake"]'
              : '.ms-figure[data-mastery-fighter="pyranda"]',
          );
          await pick.click();
          await settle(page);
          await page.screenshot({ path: `${name}-open.png` });
          await pick.click();
        }
      }
      await context.close();
    });
  }
