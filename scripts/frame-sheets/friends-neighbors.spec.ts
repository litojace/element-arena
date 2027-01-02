import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { openLobby, settle } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { OUT } from "./stage";

mkdirSync(OUT, { recursive: true });
// Frames above and below each other in the Friends list, where a tall one
// could touch the next row's or be cut by the list:
//   ITEMS=packed-bag-frame,heart-of-the-party-frame npx playwright test … friends-neighbors
// The list repeats them in turn. LANGS=en,vi,es for other languages.
const ITEMS = (process.env.ITEMS ?? "").split(",").filter(Boolean);
const LANGS = (process.env.LANGS ?? "en").split(",");
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
] as const;
const FRIENDS = 6;

for (const lang of LANGS)
  for (const { width, height, phone, island } of ITEMS.length ? SIZES : [])
    test(`neighbors in Friends at ${width}x${height}, ${lang}`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 2,
        isMobile: phone,
        hasTouch: phone,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      const friends = Array.from({ length: FRIENDS }, (_, i) => {
        const frame = ITEMS[i % ITEMS.length];
        return {
          id: `44444444-4444-4444-8444-${String(i).padStart(12, "0")}`,
          name: `Buddy ${i + 1}`,
          online: true,
          activity: "menu",
          fighter: "voltkit",
          frame,
          look: { frame },
        };
      });
      await page.addInitScript(
        ([friends, lang]) => {
          (window as any).__friends = {
            code: "a1b2c3d4",
            friends,
            incoming: [],
            outgoing: [],
          };
          localStorage.setItem("ea-locale", lang as string);
        },
        [friends, lang] as const,
      );
      await openLobby(page);
      if (island) await setInsets(page, ISLAND);
      await page.click('.lobby-rail [data-lobby-action="friends"]');
      await expect(page.locator(".fr-row")).toHaveCount(FRIENDS);
      await settle(page);
      const name = `neighbors-${width}x${height}-${lang}`;
      await page.screenshot({ path: `${OUT}/${name}.png` });
      await page
        .locator(".friends-sheet .fr-scroll")
        .evaluate((el) => el.scrollTo(0, el.scrollHeight));
      await settle(page);
      await page.screenshot({ path: `${OUT}/${name}-end.png` });
      await context.close();
    });
