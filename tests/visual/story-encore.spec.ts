import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { expectNoFontFallback } from "./font-fallback";
import { openHub, openPlayModes, settle, skipTour, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets, type Insets } from "./ui-measure";

// The Encore's way in on a chapter's trail (apps/client/src/story/world/
// encore.ts): before the third star the card says what opens it; after it,
// Play and the Encore stand side by side; a won one lights its note, on the
// card and beside the stop's stars.

type Size = { name: string; width: number; height: number; inset?: Insets };
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
  { name: "1440x900", width: 1440, height: 900 },
];

const row = (id: string, stars: number, encore = false) => ({
  id,
  stars,
  encore,
  bestSeconds: 90,
  clears: 1,
});
const stateOf = (stages: ReturnType<typeof row>[]) =>
  buildStoryState(
    { stages, claims: stages.map(({ id }) => `stage:${id}`) },
    [{ chapter: "c1", released: true }],
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
const STATE = stateOf([
  row("c1-t1", 7),
  row("c1-t2", 3),
  row("c1-t3", 7, true),
  row("c1-t4", 1),
]);
/** Every star of the chapter won, every Encore still to play. */
const STAGES = STORY_CHAPTERS[0]!.stages.map(({ id }) => id);
const ALL_WON = stateOf(STAGES.map((id) => row(id, 7)));
/** One stage of each state: its Encore's lines, its buttons, its mark. */
const CASES = [
  { state: "stars", id: "c1-t2", buttons: ["data-wm-play"], mark: 0 },
  {
    state: "open",
    id: "c1-t1",
    buttons: ["data-wm-play", "data-wm-encore"],
    mark: 1,
  },
  {
    state: "won",
    id: "c1-t3",
    buttons: ["data-wm-play", "data-wm-encore"],
    mark: 1,
  },
];

async function openTrail(
  page: Page,
  lang: string,
  inset?: Insets,
  state = STATE,
) {
  await skipTour(page);
  await page.addInitScript(
    ({ state, lang }) => {
      (window as any).__story = state;
      localStorage.setItem("ea-locale", lang);
      localStorage.setItem("ea-reduce-motion", "on");
    },
    { state, lang },
  );
  await openHub(page);
  if (inset) await setInsets(page, inset);
  await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
  await page.click("[data-wm-trail]");
  await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
    timeout: 15_000,
  });
  await page.evaluate(() => document.fonts.ready);
}

for (const size of SIZES)
  test.describe(`the Encore on the map at ${size.name}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.height < 500,
      hasTouch: size.height < 500,
    });
    for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"])
      test(`waits, opens, is won (${lang})`, async ({ page }, info) => {
        await openTrail(page, lang, size.inset);
        const card = page.locator(".wm-card");
        for (const c of CASES) {
          const stop = page.locator(`.wt-view [data-wm-stop="${c.id}"]`);
          await stop.evaluate((e: HTMLElement) => e.click());
          // Panned to its stops, as a player who taps one sees them.
          const at = await stop.evaluate((e) => {
            const r = e.getBoundingClientRect();
            return r.x + r.width / 2;
          });
          await page.mouse.move(120, size.height / 2);
          await page.mouse.wheel(0, at - size.width * 0.3);
          await expect(stop).toBeInViewport({ ratio: 1 });
          await settle(page);
          await expect(stop.locator(".wm-encore-note")).toHaveCount(c.mark);
          await expect(card.locator(".wm-encore-note.is-won")).toHaveCount(
            c.state === "won" ? 1 : 0,
          );
          await expect(card.locator(".wm-acts button")).toHaveCount(
            c.buttons.length,
          );
          // Every button whole on the card, 44 px, one size, its word on
          // one line inside it.
          const box = (await card.boundingBox())!;
          const buttons = await card
            .locator(".wm-acts button")
            .evaluateAll((list) =>
              list.map((e) => {
                const r = e.getBoundingClientRect();
                const word = e.querySelector("span")!;
                const w = word.getBoundingClientRect();
                const range = document.createRange();
                range.selectNodeContents(word);
                return {
                  hook: [...e.getAttributeNames()].find((n) =>
                    n.startsWith("data-wm-"),
                  ),
                  width: r.width,
                  height: r.height,
                  bottom: r.bottom,
                  // The gold is drawn 4 px in from the left and 8 px from the
                  // right (kit.css); a plain button fills its box.
                  room: e.classList.contains("is-primary")
                    ? Math.min(w.left - r.left - 4, r.right - w.right - 8)
                    : Math.min(w.left - r.left, r.right - w.right),
                  em: parseFloat(getComputedStyle(e).fontSize),
                  lines: range.getClientRects().length,
                };
              }),
            );
          expect(buttons.map((b) => b.hook)).toEqual(c.buttons);
          for (const b of buttons) {
            expect(b.height).toBeGreaterThanOrEqual(44);
            expect(b.width).toBeCloseTo(buttons[0]!.width, 0);
            expect(b.lines, `${c.state} ${b.hook}`).toBe(1);
            // 1.1em of gold on each side (CLAUDE.md, rule 5).
            expect(b.room, `${c.state} ${b.hook}`).toBeGreaterThanOrEqual(
              1.1 * b.em - 0.5,
            );
            expect(b.bottom).toBeLessThanOrEqual(box.y + box.height);
          }
          expect(box.y + box.height).toBeLessThanOrEqual(
            size.height - (size.inset?.bottom ?? 0),
          );
          // Nothing it says is hidden under the buttons.
          expect(
            await card.evaluate((e) => e.scrollHeight - e.clientHeight),
            c.state,
          ).toBeLessThanOrEqual(1);
          await expectNoFontFallback(page, `encore ${c.state} ${lang}`);
          await expectMarksWhole(page, `encore ${c.state} ${lang}`);
          await snap(page, info, `encore-${c.state}-${lang}-${size.name}`);
        }
      });

    // The longest languages, on the stages with a rule of their own too.
    for (const lang of ["vi", "es"])
      test(`every stage's card holds its Encore whole (${lang})`, async ({
        page,
      }) => {
        await openTrail(page, lang, size.inset, ALL_WON);
        const card = page.locator(".wm-card");
        for (const id of STAGES) {
          await page
            .locator(`.wt-view [data-wm-stop="${id}"]`)
            .evaluate((e: HTMLElement) => e.click());
          await expect(card.locator(`[data-wm-encore="${id}"]`)).toHaveCount(1);
          expect
            .soft(
              await card.evaluate((e) => e.scrollHeight - e.clientHeight),
              id,
            )
            .toBeLessThanOrEqual(1);
        }
      });
  });
