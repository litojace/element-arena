import { expect, test, type Page } from "@playwright/test";
import { BRIEFING } from "./briefing-page";
import { expectNoFontFallback } from "./font-fallback";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { openStageRoom } from "./story-stage-open";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

/*
 * A story wave stage and an elite stage in their Spire room
 * (story/story-floor.ts, story-floor-card.ts): the briefing and the top bar
 * say the stage, its own waves or captain and its three stars, never a
 * Spire floor, a blessing or a saved climb.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const STAGES = ["c1-t3", "c1-s2"];

for (const lang of ["en", "es", "vi"] as const)
  for (const size of SIZES)
    for (const stageId of STAGES)
      test(`${stageId} speaks for itself (${lang} at ${size.name})`, async ({
        browser,
      }, info) => {
        const page = await browser.newPage({
          viewport: { width: size.width, height: size.height },
          isMobile: size.phone,
          hasTouch: size.phone,
        });
        const errors = await openStageRoom(page, stageId, lang);
        if (size.island) await setInsets(page, ISLAND);
        const check = async (name: string) => {
          await settle(page);
          expect(
            await layoutProblems(page, {
              phone: size.phone,
              ...(size.island ? { inset: ISLAND } : {}),
            }),
            name,
          ).toEqual([]);
          await expectNoFontFallback(page, name);
          await expectMarksWhole(page, name);
          await snap(page, info, name);
        };
        const card = page.locator(BRIEFING);
        await expect(card.locator(".bf-stars li")).toHaveCount(3);
        await expect(page.locator("#raid-instructions")).toHaveAttribute(
          "data-ready-state",
          "ready",
          {
            timeout: 40_000,
          },
        );
        // The Spire's words, but for the stage's reason: its chapter wrote it.
        if (lang === "en") {
          const why = await card.locator(".bf-why").innerText();
          const said = (await card.innerText()).replace(why, "");
          expect(said).not.toMatch(/floor|blessing|climb/i);
        }
        // The one button is as wide as what wins, over it.
        const [goal, button] = await Promise.all(
          [".bf-goal", "#raid-instructions"].map(async (at) => {
            const { x, width } = (await card.locator(at).boundingBox())!;
            return [x, x + width];
          }),
        );
        for (const edge of [0, 1])
          expect(Math.abs(goal![edge]! - button![edge]!)).toBeLessThan(6);
        await check(`story-floor-${stageId}-${lang}-${size.name}`);
        // The fight: the bar says the stage's own words.
        await page.evaluate(() => {
          const w = window as any;
          w.__snap = { ...w.__stage.begun, code: w.__snap.code };
          w.__push();
        });
        const hud = page.locator("#raid-hud");
        await expect(hud).toBeVisible();
        if (lang === "en") await expect(hud).not.toContainText(/floor|spire/i);
        // Its title's box cuts what is over it, so it keeps room for a mark
        // on a capital ("CAPITÁN"). marks-cut.ts can't see this one: on a
        // phone the bar stands at the screen's very top.
        const room = await hud
          .locator(".raid-boss-heading > b")
          .evaluate((b) => {
            const words = document.createRange();
            words.selectNodeContents(b);
            const line = parseFloat(getComputedStyle(b).fontSize);
            const capital = document.createElement("canvas").getContext("2d")!;
            capital.font = getComputedStyle(b).font;
            const ink = capital.measureText("Á");
            const box = words.getBoundingClientRect();
            // The baseline, from the line's own box and the font's measures.
            const baseline =
              box.top +
              (box.height * ink.fontBoundingBoxAscent) /
                (ink.fontBoundingBoxAscent + ink.fontBoundingBoxDescent);
            const cutAt = b.getBoundingClientRect().top;
            return (baseline - ink.actualBoundingBoxAscent - cutAt) / line;
          });
        expect(room, "room over the title's accents, in em").toBeGreaterThan(0);
        await check(`story-floor-${stageId}-${lang}-${size.name}-begun`);
        expect(errors).toEqual([]);
        await page.close();
      });
