import {
  expect,
  test,
  type Browser,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { useLanguage } from "../../apps/client/src/i18n";
import { LOCALES, MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { stageRuleLines } from "../../apps/client/src/story/story-rules";
import {
  STORY_CHAPTERS,
  storyStage,
} from "../../packages/shared/src/story/catalog";
import {
  buildStoryState,
  type StoryState,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { storyWordIds } from "../helpers/story-words";
import {
  floorGameOf,
  type StoryReward,
} from "../../packages/shared/src/story/types";
import { expectNoFontFallback } from "./font-fallback";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { cardFaults, cutRoles } from "./reveal-cards";
import { FOUR_PRIZES, standIn } from "./story-four-prizes";
import { briefingReady, openStageRoom } from "./story-stage-open";
import { openTrail, pickStop } from "./story-trail-open";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

/*
 * Why a stage's fight happens (apps/client/src/story/stage-why.ts): on its
 * map card and in each kind of room's briefing, whole, with the longest line
 * any chapter has, and nothing at all where a stage has none.
 */
// A Keeper's room took 72 s on a quick CI runner, and a slow one is up to half
// again as slow: well past the suite's 90 s.
test.setTimeout(180_000);

type Size = { name: string; width: number; height: number; inset?: Insets };
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
  { name: "1440x900", width: 1440, height: 900 },
];
/**
 * A line as long as any chapter has: in Spanish chapter 4's T5, in Vietnamese
 * chapter 3's T2, in English a little longer than any yet.
 */
const LONGEST: Partial<Record<Locale, string>> = {
  en: "There are Echoes in the tunnel. Fight quietly, or the roof comes down.",
  es: "Este Eco de Mystowl no tiene nada de sueño, y te está tirando estrellas.",
  vi: "Tụi bản sao tráo mặt mọi người. Bị biến thành ai thì cũng cứ thắng đi.",
};
/** One stage of each kind of room: a duel, a free-for-all of four, teams under meteors, waves, an elite, the Keeper; and each later chapter's fullest card. */
const ROOMS = [
  "c1-t1",
  "c1-t2",
  "c1-t5",
  "c1-t3",
  "c1-s2",
  "c1-t8",
  "c2-t2",
  "c3-t2",
  "c4-t4",
  "c4-t7",
];
/** Of those, a match's rooms: their briefing is the Reveal, with the stars in a row. */
const REVEALS = ["c1-t1", "c1-t2", "c1-t5", "c2-t2", "c3-t2", "c4-t4"];

/** On how many lines the words of `of` stand. */
const linesOf = (of: Locator) =>
  of.evaluate((e) => {
    const words = document.createRange();
    words.selectNodeContents(e);
    const tops = [...words.getClientRects()].map((r) => Math.round(r.top));
    return new Set(tops).size;
  });

/** The briefing's first line, and on how many lines it stands. */
const firstLine = async (page: Page) => {
  const line = page.locator(
    "#arena-overlay :is(.match-reveal > .eyebrow, .bf-kicker)",
  );
  return { said: await line.textContent(), lines: await linesOf(line) };
};

type Lines = Readonly<Record<string, string>>;
/** Every stage says `line`, and each key of `lines` its own (harness/story-why-lines.ts). */
const sayWhy = (page: Page, line: string, lines: Lines = {}) =>
  page.evaluate(
    async ([path, line, lines]) =>
      (await import(/* @vite-ignore */ path)).sayWhy(line, lines),
    ["/story-why-lines.ts", line, lines] as const,
  );

/** What a rated week's Reveal adds to its rule (match.brief.arcade). */
const NO_RATING = {
  en: "rating",
  es: "rating",
  vi: "xếp hạng",
} as const;

/** What a Reveal's scroller cuts, over its first line or under its last. */
const revealCut = (page: Page) =>
  page.evaluate(() => {
    const box = document.querySelector(".match-reveal > .panel-scroll");
    if (!box) return [];
    const { top, bottom } = box.getBoundingClientRect();
    return [...box.querySelectorAll<HTMLElement>("*")]
      .map((e) => ({ e, r: e.getBoundingClientRect() }))
      .filter(
        ({ r }) => r.height && (r.top < top - 0.5 || r.bottom > bottom + 0.5),
      )
      .map(
        ({ e, r }) =>
          `${e.className || e.tagName}: ${Math.round(r.top - top)} to ${Math.round(r.bottom - bottom)}`,
      );
  });

const chapterOf = (stageId: string) =>
  STORY_CHAPTERS.find((c) => c.stages.some(({ id }) => id === stageId))!;
/** A player in `stageId`'s chapter, the latest out, with every star before it. */
const stateOf = (stageId: string, stars: (id: string) => number) => {
  const { order } = chapterOf(stageId);
  const out = STORY_CHAPTERS.filter((c) => c.order <= order);
  const played = out
    .flatMap((c) =>
      c.stages.map(({ id }) => ({
        id,
        stars: c.order < order ? 7 : stars(id),
      })),
    )
    .filter((stage) => stage.stars);
  return buildStoryState(
    {
      stages: played.map((stage) => ({
        ...stage,
        encore: false,
        bestSeconds: 90,
        clears: 1,
      })),
      claims: played.map(({ id }) => `stage:${id}`),
    },
    out.map((c) => ({ chapter: c.id, released: true })),
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
};
/** A card at its fullest: before the first win (its whole reward to come), and with every star won (its Encore open). */
const VISITS = [
  {
    visit: "first",
    stateFor: (id: string) => stateOf(id, (s) => (s === id ? 0 : 1)),
  },
  { visit: "won", stateFor: (id: string) => stateOf(id, () => 7) },
];

/** Opens a stage's card on its trail, with the longest reason: all of it shows. */
async function wholeCard(
  browser: Browser,
  info: TestInfo,
  open: {
    size: Size;
    lang: Locale;
    stageId: string;
    state: StoryState;
    name: string;
    lines?: Lines;
    /** What the stage's first clear gives, if not its own. */
    firstClear?: StoryReward;
  },
) {
  const { size, lang, stageId, state, name, lines, firstClear } = open;
  const phone = size.width < 1000;
  const page = await browser.newPage({
    viewport: { width: size.width, height: size.height },
    isMobile: phone,
    hasTouch: phone,
  });
  await openTrail(page, lang, state, {
    ...size,
    region: chapterOf(stageId).order,
    ready: async () => {
      await sayWhy(page, LONGEST[lang]!, lines);
      if (firstClear) await standIn(page, stageId, { firstClear });
    },
  });
  await pickStop(page, stageId);
  await settle(page);
  const card = page.locator(".wm-card");
  await expect(card.locator(".story-why")).toHaveText(LONGEST[lang]!);
  for (const line of Object.values(lines ?? {}))
    await expect(card).toContainText(line);
  await snap(page, info, name);
  // The whole card shows, nothing of it under its buttons.
  expect(
    await card.evaluate((e) => e.scrollHeight - e.clientHeight),
  ).toBeLessThanOrEqual(0);
  await expectNoFontFallback(page, name);
  await expectMarksWhole(page, name);
  return page;
}

/**
 * The longest pair of goals a stage has (chapter 3's T2), on the card of
 * chapter 1's own free-for-all, whose rule takes two lines too: on a small
 * phone its rewards slid under PLAY (#320, 23 Dec).
 */
const LONG_GOALS: Partial<Record<Locale, Lines>> = {
  es: {
    "story.goal.everyRound": "Gana 3 rondas con elementos distintos",
    "story.goal.allKos": "Gana una ronda con más del 80% de vida",
  },
  vi: {
    "story.goal.everyRound": "Thắng 3 hiệp, mỗi hiệp một hệ khác nhau",
    "story.goal.allKos": "Thắng một hiệp khi còn trên 80% máu",
  },
};
for (const size of SIZES)
  for (const lang of ["es", "vi"] as const)
    for (const { visit, stateFor } of VISITS)
      test(`a card with the longest goals is whole, ${visit} (${lang} at ${size.name})`, async ({
        browser,
      }, info) => {
        const page = await wholeCard(browser, info, {
          size,
          lang,
          stageId: "c1-t2",
          state: stateFor("c1-t2"),
          name: `why-map-goals-${visit}-${lang}-${size.name}`,
          lines: LONG_GOALS[lang]!,
        });
        await page.close();
      });

/**
 * A first clear that gives a title and three items, as the story's last
 * stage does: they were half under PLAY on a phone (23 Dec). All four show,
 * in one row, each its own 44 px to tap.
 */
for (const size of SIZES)
  for (const lang of ["en", "es", "vi"] as const)
    test(`a card with four prizes is whole (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      const page = await wholeCard(browser, info, {
        size,
        lang,
        stageId: "c1-t1",
        state: stateOf("c1-t1", () => 0),
        name: `why-map-prizes-${lang}-${size.name}`,
        firstClear: FOUR_PRIZES,
      });
      const row = await page.locator(".wm-card .wm-prizes").evaluate((row) => {
        const prizes = [...row.children].map((e) => e.getBoundingClientRect());
        const words = document.createRange();
        words.selectNodeContents(row.parentElement!.firstElementChild!);
        const label = words.getBoundingClientRect().left,
          icon = row
            .querySelector(".title-tag > .title-badge")!
            .getBoundingClientRect().left;
        return {
          // The title's first icon starts under its label.
          off: Math.round(Math.abs(icon - label)),
          // The last picture (a frame's ring reaches past it) stays whole.
          room:
            row.closest(".wm-card")!.getBoundingClientRect().right -
            Math.max(
              ...[...row.querySelectorAll(".raid-cosmetic-preview")].map(
                (e) => e.getBoundingClientRect().right,
              ),
            ),
          prizes: prizes.length,
          rows: new Set(prizes.map((p) => Math.round(p.top + p.height / 2)))
            .size,
          tap: Math.min(...prizes.flatMap((p) => [p.width, p.height])),
        };
      });
      expect(row).toMatchObject({ prizes: 4, rows: 1 });
      expect(row.off).toBeLessThanOrEqual(3);
      expect(row.room).toBeGreaterThanOrEqual(8);
      expect(row.tap).toBeGreaterThanOrEqual(44);
      expect(
        await layoutProblems(page, {
          phone: size.width < 1000,
          inset: size.inset,
        }),
      ).toEqual([]);
      await page.close();
    });

/** The story's last stage gives a Keeper's note too (docs/keeper-notes.md). */
const KEEPER_STAGE = STORY_CHAPTERS[0]!.finale;
for (const size of SIZES)
  for (const lang of ["en", "es", "vi"] as const)
    test(`a card with four prizes and a note is whole (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      const page = await wholeCard(browser, info, {
        size,
        lang,
        stageId: KEEPER_STAGE,
        state: stateOf(KEEPER_STAGE, (id) => (id === KEEPER_STAGE ? 0 : 1)),
        name: `why-map-prizes-note-${lang}-${size.name}`,
        firstClear: FOUR_PRIZES,
      });
      await expect(page.locator(".wm-card .note-chip")).toBeVisible();
      const prizes = page.locator(".wm-card .wm-prize");
      await expect(prizes).toHaveCount(4);
      for (const prize of await prizes.all()) {
        const { width, height } = (await prize.boundingBox())!;
        expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
      }
      expect(
        await layoutProblems(page, {
          phone: size.width < 1000,
          inset: size.inset,
        }),
      ).toEqual([]);
      await page.close();
    });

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
        const why = page.locator("#arena-overlay :is(.story-why, .bf-why)");
        await expect(why).toHaveText(LONGEST[lang]!);
        await briefingReady(page);
        await settle(page);
        const name = `why-${stageId}-${lang}-${size.name}`;
        await snap(page, info, name);
        expect(await revealCut(page)).toEqual([]);
        // The same first line in every kind of room; a match's ends in the
        // stage's name, which is a briefing's page's title.
        const { said, lines } = await firstLine(page);
        const words = MESSAGES[lang];
        expect(said).toContain(words["story.result.kicker"].split(" · ")[0]!);
        const stageName = words[`story.name.${stageId}` as "story.name.c1-t1"];
        if (REVEALS.includes(stageId))
          expect(said!.endsWith(` · ${stageName}`), said!).toBe(true);
        else
          await expect(page.locator(".bf-head .bf-title")).toHaveText(
            stageName,
          );
        expect(lines).toBe(1);
        if (REVEALS.includes(stageId)) {
          await expect(page.locator(".story-stars li")).toHaveCount(3);
          expect(await cardFaults(page)).toEqual([]);
        }
        // A story room has no rating.
        await expect(page.locator("#arena-overlay")).not.toContainText(
          NO_RATING[lang],
        );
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
          const page = await wholeCard(browser, info, {
            size,
            lang,
            stageId,
            state: stateFor(stageId),
            name: `why-map-${visit}-${stageId}-${lang}-${size.name}`,
          });
          await page.close();
        });
  }

/** The stages with a rule to say, by chapter. Chapter 1's own: story-trail.spec.ts. */
const RULED = STORY_CHAPTERS.slice(1).map(({ id, stages }) => ({
  chapter: id,
  ids: stages.filter((s) => stageRuleLines(s).length).map((s) => s.id),
}));
for (const { chapter, ids } of RULED)
  for (const size of SIZES)
    for (const lang of ["en", "es", "vi"] as const)
      test(`${chapter}'s cards say their stage's rule (${lang} at ${size.name})`, async ({
        browser,
      }, info) => {
        expect(ids.length).toBeGreaterThan(0);
        // The rules' lines below are in the card's language.
        useLanguage(MESSAGES[lang]);
        const phone = size.width < 1000;
        const page = await browser.newPage({
          viewport: { width: size.width, height: size.height },
          isMobile: phone,
          hasTouch: phone,
        });
        await openTrail(
          page,
          lang,
          stateOf(ids[0]!, () => 7),
          {
            ...size,
            region: chapterOf(ids[0]!).order,
          },
        );
        const card = page.locator(".wm-card");
        for (const id of ids) {
          await pickStop(page, id);
          // Every rule, a line each: chapter 7's T2 has two. (Not its
          // reason, nor its Encore's line, which stands in a box.)
          const { stage } = storyStage(id)!;
          await expect(card.locator("> .wm-line:not(.story-why)")).toHaveText(
            stageRuleLines(stage),
          );
          await settle(page);
          expect(
            await card.evaluate((e) => e.scrollHeight - e.clientHeight),
            `${id}: hidden under the card's foot`,
          ).toBeLessThanOrEqual(1);
          const name = `why-rule-${id}-${lang}-${size.name}`;
          await expectNoFontFallback(page, name);
          await expectMarksWhole(page, name);
          await snap(page, info, name);
        }
        await page.close();
      });

for (const { id: lang } of LOCALES)
  test(`every champion's role fits a Reveal's card (${lang})`, async ({
    browser,
  }) => {
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    await openStageRoom(page, "c1-t2", lang);
    await briefingReady(page);
    await settle(page);
    expect(await cutRoles(page, lang)).toEqual([]);
    await page.close();
  });

/**
 * The stages that say what wins them (stage-win.ts): a Keeper's, in each
 * chapter the game has, and a floor game's.
 */
const WINS = storyWordIds(MESSAGES.en, "story.win.").inGame;
const isFloorGame = (stageId: string) =>
  STORY_CHAPTERS.some((c) =>
    c.stages.some((s) => s.id === stageId && floorGameOf(s.kind)),
  );

for (const stageId of WINS)
  for (const size of SIZES)
    for (const { id: lang } of LOCALES)
      test(`${stageId}'s briefing says what wins it (${lang} at ${size.name})`, async ({
        browser,
      }, info) => {
        const phone = size.width < 1000;
        const page = await browser.newPage({
          viewport: { width: size.width, height: size.height },
          isMobile: phone,
          hasTouch: phone,
        });
        await openStageRoom(page, stageId, lang);
        if (size.inset) await setInsets(page, size.inset);
        const goal = page.locator(".bf-aim");
        await expect(goal).toHaveText(
          MESSAGES[lang][`story.win.${stageId}` as "story.win.c1-t8"],
        );
        await settle(page);
        const name = `win-${stageId}-${lang}-${size.name}`;
        await snap(page, info, name);
        // A floor game's is a call, a Keeper's a sentence or two.
        expect(await linesOf(goal)).toBeLessThanOrEqual(
          isFloorGame(stageId) ? 2 : 4,
        );
        expect(
          await layoutProblems(page, {
            phone,
            ...(size.inset ? { inset: size.inset } : {}),
          }),
        ).toEqual([]);
        await expectNoFontFallback(page, name);
        await expectMarksWhole(page, name);
        await page.close();
      });

test("a Reveal with more to say than fits is cut at its foot, never over its cards", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  await openStageRoom(page, "c1-t1", "en", async () => {});
  await briefingReady(page);
  await settle(page);
  const over = await page.evaluate(() => {
    const box = document.querySelector(".match-reveal > .panel-scroll")!;
    const line = box.querySelector(".story-why")!;
    for (let i = 0; i < 4; i++) line.after(line.cloneNode(true));
    const card = box.querySelector(".rv-you")!.getBoundingClientRect();
    return {
      full: box.scrollHeight > box.clientHeight,
      top: card.top - box.getBoundingClientRect().top,
    };
  });
  expect(over.full).toBe(true);
  expect(over.top).toBeGreaterThanOrEqual(0);
  await page.close();
});
