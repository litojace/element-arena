// Every word on the results keeps WCAG AA contrast against what is really
// drawn under it (word-contrast.ts): on each kind of end, in Details too, and
// beside the palest courts. RESULTS_COURTS=all looks at every court.
import { expect, test, type Browser } from "@playwright/test";
import { ARENAS, type ArenaId } from "../../packages/shared/src/index";
import {
  ENDS,
  NO_INSET,
  SMALL,
  playOut,
  settled,
  type End,
} from "../../scripts/results-2-0/ends";
import { snap } from "./helpers";
import { measure } from "./word-contrast";

const PALEST: ArenaId[] = ["frostbite-lake", "cloud-deck"];
const COURTS =
  process.env.RESULTS_COURTS === "all"
    ? (Object.keys(ARENAS) as ArenaId[])
    : PALEST;
/** The podium's court shows the most, a loss's is shaded. (The names on the
 * court are the stage's, hidden from readers, so not measured here: they
 * carry their own ink edge.) */
const ON_COURTS = ["ffa-first", "duel-loss"];

type Info = Parameters<typeof snap>[1];
async function look(browser: Browser, info: Info, end: End, court?: ArenaId) {
  const context = await browser.newContext({
      viewport: SMALL,
      isMobile: true,
      hasTouch: true,
    }),
    page = await context.newPage(),
    name = [end.name, court].filter(Boolean).join("-");
  await playOut(page, end, { inset: NO_INSET, lang: "en", court });
  await settled(page);
  const poor = await measure(page, name);
  await snap(page, info, `results-contrast-${name}`);
  const more = page.locator("#result-details");
  if (!court && (await more.count())) {
    await more.tap();
    await expect(page.locator(".rx-sheet")).toBeVisible();
    await settled(page);
    poor.push(...(await measure(page, `${name} details`)));
  }
  expect(poor).toEqual([]);
  await context.close();
}

for (const end of ENDS)
  test(`the words of ${end.name} read`, ({ browser }, info) =>
    look(browser, info, end));

for (const court of COURTS)
  for (const name of ON_COURTS)
    test(`the words of ${name} read on ${court}`, ({ browser }, info) =>
      look(
        browser,
        info,
        ENDS.find((e) => e.name === name)!,
        court,
      ));
