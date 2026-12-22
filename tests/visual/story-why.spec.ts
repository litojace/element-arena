import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { expectNoFontFallback } from "./font-fallback";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { openStageRoom } from "./story-stage-open";
import { openTrail, pickStop } from "./story-trail-open";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

/*
 * Why a stage's fight happens (apps/client/src/story/stage-why.ts): on its
 * map card and in each kind of room's briefing, whole, with the longest line
 * any chapter has, and nothing at all where a stage has none.
 */
type Size = { name: string; width: number; height: number; inset?: Insets };
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
  { name: "1440x900", width: 1440, height: 900 },
];
/**
 * The longest line of the chapters' "Why this fight" tables
 * (docs/story/read-through/ on claude/story-read-through): chapter 3's T4 in
 * English and, as a draft, in Spanish; chapter 4's T4 in Vietnamese.
 */
const LONGEST: Partial<Record<Locale, string>> = {
  en: "Hide on the roofs with Shadopus. Look for the one not grinning.",
  es: "Escóndete en los tejados con Shadopus. Busca al que no sonríe.",
  vi: "Một đứa nhóc đang mơ làm người lớn. Đường thì đi ngang qua đó.",
};
/** One stage of each kind of room: a duel, a free-for-all of four, teams under meteors, waves, an elite, the Keeper. */
const ROOMS = ["c1-t1", "c1-t2", "c1-t5", "c1-t3", "c1-s2", "c1-t8"];

/** Every stage says `line` (harness/story-why-lines.ts). */
const sayWhy = (page: Page, line: string) =>
  page.evaluate(
    async ([path, line]) =>
      (await import(/* @vite-ignore */ path!)).sayWhy(line),
    ["/story-why-lines.ts", line],
  );

const CHAPTER = STORY_CHAPTERS[0]!;
const stateOf = (stars: (id: string) => number) => {
  const played = CHAPTER.stages.filter(({ id }) => stars(id));
  return buildStoryState(
    {
      stages: played.map(({ id }) => ({
        id,
        stars: stars(id),
        encore: false,
        bestSeconds: 90,
        clears: 1,
      })),
      claims: played.map(({ id }) => `stage:${id}`),
    },
    [{ chapter: CHAPTER.id, released: true }],
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
};
/** A card at its fullest: before the first win (its whole reward to come), and with every star won (its Encore open). */
const VISITS = [
  {
    visit: "first",
    stateFor: (id: string) => stateOf((s) => (s === id ? 0 : 1)),
  },
  { visit: "won", stateFor: () => stateOf(() => 7) },
];

for (const size of SIZES)
  for (const lang of ["en", "es", "vi"] as const) {
    for (const stageId of ROOMS)
      test(`${stageId}'s briefing says why (${lang} at ${size.name})`, async ({
        browser,
      }, info) => {
        const phone = size.width < 1000;
        const page = await browser.newPage({
          viewport: { width: size.width, height: size.height },
          isMobile: phone,
          hasTouch: phone,
        });
        const errors = await openStageRoom(page, stageId, lang, () =>
          sayWhy(page, LONGEST[lang]!),
        );
        if (size.inset) await setInsets(page, size.inset);
        const why = page.locator("#arena-overlay .story-why");
        await expect(why).toHaveText(LONGEST[lang]!);
        // A Reveal's cards have turned over: it draws itself again until then.
        await expect(
          page.locator("#instructions-ready, #raid-instructions"),
        ).toBeEnabled({ timeout: 20_000 });
        await settle(page);
        const name = `why-${stageId}-${lang}-${size.name}`;
        await snap(page, info, name);
        expect(
          await layoutProblems(page, {
            phone,
            ...(size.inset ? { inset: size.inset } : {}),
          }),
        ).toEqual([]);
        await expectNoFontFallback(page, name);
        await expectMarksWhole(page, name);
        expect(errors).toEqual([]);
        await page.close();
      });
    for (const { visit, stateFor } of VISITS)
      for (const stageId of ROOMS)
        test(`${stageId}'s card says why, ${visit} (${lang} at ${size.name})`, async ({
          browser,
        }, info) => {
          const phone = size.width < 1000;
          const page = await browser.newPage({
            viewport: { width: size.width, height: size.height },
            isMobile: phone,
            hasTouch: phone,
          });
          await openTrail(page, lang, stateFor(stageId), {
            ...size,
            ready: () => sayWhy(page, LONGEST[lang]!),
          });
          await pickStop(page, stageId);
          await settle(page);
          const card = page.locator(".wm-card");
          await expect(card.locator(".story-why")).toHaveText(LONGEST[lang]!);
          const name = `why-map-${visit}-${stageId}-${lang}-${size.name}`;
          await snap(page, info, name);
          // The whole card shows, nothing of it under its buttons.
          expect(
            await card.evaluate((e) => e.scrollHeight - e.clientHeight),
          ).toBeLessThanOrEqual(0);
          await expectNoFontFallback(page, name);
          await expectMarksWhole(page, name);
          await page.close();
        });
  }
