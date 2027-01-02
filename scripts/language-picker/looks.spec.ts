import { test } from "@playwright/test";
import { settle } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { LOOKS, wear } from "./looks";
import { connected, open } from "./open";

/** Each look of the closed field on both screens, whole and close up. */
const OUT = process.env.SHOTS ?? "test-results/language-looks";
const SIZES = [
  { name: "852x393", width: 852, height: 393, island: true },
  { name: "667x375", width: 667, height: 375, island: false },
];
for (const size of SIZES)
  for (const screen of ["sign-in", "title"] as const)
    for (const look of LOOKS)
      test(`${look} ${screen} ${size.name}`, async ({ browser }) => {
        const context = await browser.newContext({
          viewport: { width: size.width, height: size.height },
          isMobile: true,
          hasTouch: true,
          deviceScaleFactor: 3,
        });
        const page = await context.newPage();
        await open(page, screen, "vi");
        if (size.island) await setInsets(page, ISLAND);
        if (screen === "title") await connected(page);
        await settle(page);
        await wear(page, look);
        await settle(page);
        const path = `${OUT}/${look}-${screen}-${size.name}`;
        await page.screenshot({ path: `${path}.png` });
        await context.close();
      });
