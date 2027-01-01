// Every word on the results keeps WCAG AA contrast against what is really
// drawn under it (word-contrast.ts): on each kind of end, in Details too, and
// on every court, raid and Spire zone it can end on (results-grounds.ts).
import { expect, test, type Browser } from "@playwright/test";
import {
  ENDS,
  NO_INSET,
  SMALL,
  playOut,
  settled,
  type End,
} from "../../scripts/results-2-0/ends";
import { snap } from "./helpers";
import {
  COURT_GROUNDS,
  RAID_GROUNDS,
  SPIRE_GROUNDS,
  showGround,
} from "./results-grounds";
import { measure } from "./word-contrast";

type Info = Parameters<typeof snap>[1];
async function look(browser: Browser, info: Info, end: End) {
  const context = await browser.newContext({
      viewport: SMALL,
      isMobile: true,
      hasTouch: true,
    }),
    page = await context.newPage(),
    { name } = end;
  await playOut(page, end, { inset: NO_INSET, lang: "en" });
  await settled(page);
  const poor = await measure(page, name);
  await snap(page, info, `results-contrast-${name}`);
  const more = page.locator("#result-details");
  if (await more.count()) {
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

/** A climb ends on its zone's tower, or on the court of the zone's boss. */
const CLIMB_GROUNDS = [...SPIRE_GROUNDS, ...RAID_GROUNDS];
/** In Chinese: its short mode word stands furthest out, where the shade is
 *  still coming in. The names on the court are the stage's, hidden from
 *  readers, so not measured here: they carry their own ink edge. */
for (const [name, grounds] of [
  ["ffa-first", COURT_GROUNDS],
  ["duel-loss", COURT_GROUNDS],
  ["raid-clear", RAID_GROUNDS],
  ["raid-wipe", RAID_GROUNDS],
  ["spire-zone", CLIMB_GROUNDS],
  ["spire-fall", CLIMB_GROUNDS],
] as const)
  test(`the words of ${name} read on every ground it has`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
        viewport: SMALL,
        isMobile: true,
        hasTouch: true,
      }),
      page = await context.newPage();
    await playOut(
      page,
      ENDS.find((e) => e.name === name)!,
      {
        inset: NO_INSET,
        lang: "zh-Hans",
      },
    );
    await settled(page);
    const poor: string[] = [];
    for (const ground of grounds) {
      await showGround(page, ground);
      poor.push(...(await measure(page, `${name} on ${ground.name}`)));
    }
    expect(poor).toEqual([]);
    await context.close();
  });

// A coin's shadow lay over the mark of "Lần" under it.
// (The coin has none since 31 Dec 2026, coin-ring.spec.ts: XP's icon does.)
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
  const words = page.locator(".rx-reward.is-xp small");
  /** How many pixels are the words' own color, whole. A letter's soft edge is
   *  part ground, darker over the shadow though the word lies on top: with
   *  every pixel over 170 counted, one edge pixel (173 bare, 170 over the
   *  shadow) failed the test on some machines (29 Dec 2026). */
  const inked = async () =>
    page.evaluate(
      async ([png, color]) => {
        const picture = await createImageBitmap(
            await (await fetch(`data:image/png;base64,${png}`)).blob(),
          ),
          c = new OffscreenCanvas(picture.width, picture.height).getContext(
            "2d",
          )!;
        c.drawImage(picture, 0, 0);
        const { data } = c.getImageData(0, 0, picture.width, picture.height);
        // (Its color as it is painted: a theme's can come as oklch.)
        c.fillStyle = color!;
        c.fillRect(0, 0, 1, 1);
        const own = c.getImageData(0, 0, 1, 1).data;
        const isOwn = (i: number) =>
          [0, 1, 2].every((n) => Math.abs(data[i + n]! - own[n]!) <= 2);
        let count = 0;
        for (let i = 0; i < data.length; i += 4) if (isOwn(i)) count++;
        return count;
      },
      [
        (await words.screenshot()).toString("base64"),
        await words.evaluate((el) => getComputedStyle(el).color),
      ],
    );
  const drawn = await inked();
  await page.addStyleTag({
    content: ".rx-icon > * { filter: none !important; }",
  });
  const bare = await inked();
  expect(bare).toBeGreaterThan(200);
  expect(drawn).toBe(bare);
  await context.close();
});
