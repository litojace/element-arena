/**
 * Each end as the game shows it today, at 852×393, scale 2; with LANG_SMALL=vi
 * (or es) on a small phone in that language, with VICTORY=<id> as the owner
 * of that victory scene and AT=<ms> to catch it.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import {
  ENDS,
  NO_INSET,
  PHONE,
  SIZE,
  SMALL,
  playOut,
  settled,
  type Look,
} from "./ends";

const OUT = resolve(process.env.OUT ?? "results-2-0-shots/today");
/** When the picture is taken, in ms after the rewards came in. */
const AT = process.env.AT ? Number(process.env.AT) : undefined;
const lang = process.env.LANG_SMALL as Look["lang"] | undefined;
const look: Look = {
  ...(lang ? { inset: NO_INSET, lang } : PHONE),
  victory: process.env.VICTORY,
};
const suffix = lang ? `-${lang}` : "";
const only = (process.env.ENDS ?? "").split(",").filter(Boolean);

for (const end of ENDS.filter((e) => !only.length || only.includes(e.name)))
  test(end.name, async ({ browser }) => {
    mkdirSync(OUT, { recursive: true });
    const context = await browser.newContext({
      viewport: lang ? SMALL : SIZE,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await playOut(page, end, look);
      await settled(page, AT);
      await page.screenshot({ path: `${OUT}/${end.name}${suffix}.png` });
      await page.locator("#result-details").tap();
      await page.locator(".rx-sheet").waitFor();
      const under = await page
        .locator(".rx-sheet-body")
        .evaluate((el) => el.scrollHeight - el.clientHeight);
      await page.screenshot({
        path: `${OUT}/${end.name}${suffix}-details.png`,
      });
      console.log(
        `${end.name}: ${under}px of Details under the fold, errors ${errors.join(" | ") || "none"}`,
      );
    } finally {
      await context.close();
    }
  });
