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

// A coin's shadow lay over the mark of "Lần" under it.
test("an icon's shadow takes nothing off the words under it", async ({
  browser,
}) => {
  const context = await browser.newContext({
      viewport: SMALL,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    }),
    page = await context.newPage();
  await playOut(
    page,
    ENDS.find((e) => e.name === "story-chest")!,
    {
      inset: NO_INSET,
      lang: "vi",
    },
  );
  await settled(page);
  const words = page.locator(".rx-reward.is-coins small");
  /** How many of the words' pixels are as light as they are written. */
  const light = async () =>
    page.evaluate(
      async (png) => {
        const picture = await createImageBitmap(
            await (await fetch(`data:image/png;base64,${png}`)).blob(),
          ),
          c = new OffscreenCanvas(picture.width, picture.height).getContext(
            "2d",
          )!;
        c.drawImage(picture, 0, 0);
        const { data } = c.getImageData(0, 0, picture.width, picture.height);
        let count = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i]! > 170) count++;
        return count;
      },
      (await words.screenshot()).toString("base64"),
    );
  const drawn = await light();
  await page.addStyleTag({
    content: ".rx-icon { filter: none !important; }",
  });
  const bare = await light();
  expect(bare).toBeGreaterThan(200);
  expect(drawn).toBe(bare);
  await context.close();
});
