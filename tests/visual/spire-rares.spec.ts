/**
 * The golden blessings on the card choice between floors: after a zone's
 * elite (three of them), and one among the ordinary cards that completes a
 * pair. The room is a real climb (harness/rooms.ts); only the hands and the
 * cards on offer are set, so every thing and pair is looked at.
 */
import { expect, test, type Page } from "@playwright/test";
import {
  box,
  createRoom,
  inside,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

const SIZES = [
  { name: "667", width: 667, height: 375, phone: true },
  { name: "844", width: 844, height: 390, phone: true },
  { name: "852-island", width: 852, height: 393, phone: true, inset: ISLAND },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const DEALS = {
  // The elite's gift; the first completes a pair, the others don't yet.
  elite: {
    offer: ["overflow", "dancer", "domino"],
    hand: { leech: 2, keen: 1 },
  },
  "elite-2": {
    offer: ["streak", "finish", "buddy"],
    hand: { surge: 1, focus: 1 },
  },
  // One among ordinary cards, and an ordinary card that completes a pair.
  mixed: { offer: ["wake", "streak", "keen"], hand: { dancer: 1, keen: 2 } },
};

async function cards(page: Page, deal: (typeof DEALS)[keyof typeof DEALS]) {
  await page.evaluate(({ offer, hand }) => {
    const w = window as any;
    const spire = w.__spireArena.raid.spire;
    spire.offers.me = offer;
    spire.blessings.me = hand;
    w.__spireArena.deadline = w.__spireArena.time + 20;
    w.__spireStep(0.04);
  }, deal);
  await expect(page.locator(".spire-blessings > button")).toHaveCount(3);
  await settle(page);
}

for (const size of SIZES)
  for (const lang of size.name === "667"
    ? ["en", "vi", "es", "zh-Hans", "ja", "ko"]
    : ["en", "vi"])
    test(`golden blessing cards at ${size.name} in ${lang}`, async ({
      browser,
    }, info) => {
      test.setTimeout(180_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
        const errors = await openHub(page);
        if (size.inset) await setInsets(page, size.inset);
        await page.evaluate((look) => {
          if (look) document.documentElement.dataset.rareLook = look;
          (window as any).__room("spire", { floor: 6, stage: "intermission" });
        }, process.env.RARE_LOOK);
        await openPlayPanel(page);
        await createRoom(page);
        await pushUntilBattle(page, { court: false });
        for (const [name, deal] of Object.entries(DEALS)) {
          await cards(page, deal);
          await snap(page, info, `rares-${name}-${size.name}-${lang}`);
          const options = await box(page, ".spire-blessings");
          for (const card of await page
            .locator(".spire-blessings > button")
            .all()) {
            const edge = (await card.boundingBox())!;
            expect(inside(edge, options)).toBe(true);
            expect(
              inside(
                (await card.locator(".raid-rite-copy").boundingBox())!,
                edge,
              ),
              `${name}: the words stay on their card`,
            ).toBe(true);
          }
          await expectMarksWhole(page, `rares-${name}-${lang}-${size.name}`);
          expect(await layoutProblems(page, { phone: size.phone, inset: size.inset })).toEqual([]);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
