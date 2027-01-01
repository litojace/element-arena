/**
 * Each briefing as the game shows it, at SIZE (default 844x390), scale 2.
 * GUIDE=1 opens its guide too. OUT=<folder>, LANG_SHOWN=vi|es|en, ONLY=wave,keeper for some.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import type { Locale } from "../../apps/client/src/i18n/all";
import { settle } from "../../tests/visual/helpers";
import { ISLAND } from "../../tests/visual/ui-measure";
import { BRIEFINGS, openBriefing, type Size } from "./briefings";

const SIZES: readonly Size[] = [
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, inset: ISLAND },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
const list = (name: string, all: string) =>
  (process.env[name] ?? all).split(",").filter(Boolean);
const OUT = resolve(process.env.OUT ?? "test-results/stage-briefings-shots");
const lang = (process.env.LANG_SHOWN ?? "vi") as Locale;
const sizes = list("SIZE", "844x390");
const only = list("ONLY", "");

for (const size of SIZES.filter((s) => sizes.includes(s.name)))
  for (const briefing of BRIEFINGS)
    if (!only.length || only.includes(briefing.name))
      test(`${briefing.name} ${size.name}`, async ({ browser }) => {
        mkdirSync(OUT, { recursive: true });
        const { page, errors } = await openBriefing(
          browser,
          briefing,
          size,
          lang,
        );
        if (!["duel", "ffa", "teams"].includes(briefing.name))
          await page.locator(".bf-comic.is-drawn").waitFor({ timeout: 60_000 });
        await settle(page);
        await page.waitForTimeout(900);
        await page.screenshot({
          path: `${OUT}/${briefing.name}-${size.name}-${lang}.png`,
        });
        const more = page.locator("#briefing-more");
        if (process.env.GUIDE && (await more.count())) {
          await more.click();
          await page.screenshot({
            path: `${OUT}/${briefing.name}-${size.name}-${lang}-guide.png`,
          });
        }
        if (errors.length) console.log(briefing.name, errors.join(" | "));
        await page.close();
      });
