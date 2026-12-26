import { expect, test } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  buildStoryState,
  NO_STORY_PROGRESS,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import type { StoryChapter } from "../../packages/shared/src/story/types";
import { expectNoFontFallback } from "./font-fallback";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { openStoryMap } from "./story-trail-open";
import { ISLAND, layoutProblems, type Insets } from "./ui-measure";

/*
 * The Notebook's "So far" (apps/client/src/story/world/so-far.ts): two lines
 * for each chapter finished, newest first; no such page before the first.
 */
type Size = { name: string; width: number; height: number; inset?: Insets };
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
  { name: "1440x900", width: 1440, height: 900 },
];
const LANGS = ["en", "es", "vi"] as const;

/**
 * Chapters 2 to 4 as this page will see them: their agreed lines
 * (docs/story/read-through/ on claude/story-read-through), and drafts as long
 * in Spanish and Vietnamese.
 */
const NEXT: {
  element: StoryChapter["element"];
  words: Record<
    (typeof LANGS)[number],
    [title: string, one: string, two: string]
  >;
}[] = [
  {
    element: "Water",
    words: {
      en: [
        "Tide's Out",
        "Tidelotl flooded everyone out, because everyone leaves. We stayed.",
        "The wobble isn't from the sea. An old note says: ask the gardener.",
      ],
      es: [
        "Cuando baja la marea",
        "Tidelotl echó a todos con agua, porque todos se van. Nos quedamos.",
        "El temblor no viene del mar. Una nota dice: pregunta al jardinero.",
      ],
      vi: [
        "Lúc Triều Rút",
        "Tidelotl dâng nước đuổi hết mọi người, vì ai rồi cũng đi. Tụi mình ở lại.",
        "Tiếng rung không phải từ biển. Mẩu giấy cũ ghi: hỏi người làm vườn.",
      ],
    },
  },
  {
    element: "Shadow",
    words: {
      en: [
        "The One With the Shadow",
        "Inkpurr hid in its own copies till it lost itself. We found it.",
        "Something out there hides even better. And Mystowl knows more than it says.",
      ],
      es: [
        "El de la sombra",
        "Inkpurr se escondió en sus copias hasta perderse. Lo encontramos.",
        "Algo ahí fuera se esconde aún mejor. Y Mystowl sabe más de lo que dice.",
      ],
      vi: [
        "Đứa Có Cái Bóng",
        "Inkpurr trốn trong bản sao tới mức lạc luôn chính mình. Tụi mình tìm ra rồi.",
        "Ngoài kia có thứ trốn còn giỏi hơn. Mà Mystowl biết nhiều hơn nó nói.",
      ],
    },
  },
  {
    element: "Psychic",
    words: {
      en: [
        "Five More Minutes",
        "Four Keepers, and all four said “it's not me”. So it's something else.",
        "We call it the wrong note. We're going to find it. Mystowl went quiet.",
      ],
      es: [
        "Cinco minutos más",
        "Cuatro Guardianes, y los cuatro: «yo no fui». Entonces es otra cosa.",
        "La llamamos la nota falsa. Vamos a encontrarla. Mystowl se quedó callado.",
      ],
      vi: [
        "Năm Phút Nữa Thôi",
        "Bốn Thú Giữ Nốt đều nói “không phải tại ta”. Vậy là do một thứ khác.",
        "Cả nhóm gọi nó là nốt sai, và sẽ đi tìm nó. Còn Mystowl thì im lặng.",
      ],
    },
  },
];
const first = STORY_CHAPTERS[0]!;
const chapters = NEXT.map(({ element }, i): StoryChapter => ({
  ...first,
  id: `c${i + 2}` as StoryChapter["id"],
  order: i + 2,
  element,
  stages: first.stages.map((s) => ({
    ...s,
    id: s.id.replace("c1", `c${i + 2}`),
    ...(s.follows && { follows: s.follows.replace("c1", `c${i + 2}`) }),
  })) as StoryChapter["stages"],
}));
const wordsIn = (lang: (typeof LANGS)[number]) =>
  Object.fromEntries(
    NEXT.flatMap(({ words }, i) => {
      const [title, one, two] = words[lang];
      return [
        [`story.ch${i + 2}.title`, title],
        [`story.sofar.c${i + 2}.one`, one],
        [`story.sofar.c${i + 2}.two`, two],
      ];
    }),
  );

/** The story with its first `n` chapters won, of `all` in the build. */
const finished = (n: number, all: StoryChapter[]) =>
  buildStoryState(
    {
      stages: all.slice(0, n).flatMap((c) =>
        c.stages.map(({ id }) => ({
          id,
          stars: 3,
          encore: false,
          bestSeconds: 90,
          clears: 1,
        })),
      ),
      claims: all
        .slice(0, n)
        .flatMap((c) => c.stages.map(({ id }) => `stage:${id}`)),
    },
    all.map((c) => ({ chapter: c.id, released: true })),
    STORY_CONTENT,
    all,
  );

for (const size of SIZES)
  for (const lang of LANGS)
    for (const done of [1, 4])
      test(`${done} finished (${lang} at ${size.name})`, async ({
        browser,
      }, info) => {
        const phone = size.width < 1000;
        const page = await browser.newPage({
          viewport: { width: size.width, height: size.height },
          isMobile: phone,
          hasTouch: phone,
        });
        const more = done > 1 ? chapters : [];
        const errors = await openStoryMap(
          page,
          lang,
          finished(done, [first, ...more]),
          {
            ...size,
            ready: () =>
              page.evaluate(
                async ([path, more, words]) =>
                  (await import(/* @vite-ignore */ path)).addChapters(
                    more,
                    words,
                  ),
                [
                  "/story-chapters.ts",
                  more,
                  done > 1 ? wordsIn(lang) : {},
                ] as const,
              ),
          },
        );
        await page.click("[data-wm-tab='notebook']");
        // The first page there is, newest chapter first.
        await expect(page.locator("[data-wm-sofar]")).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        expect(
          await page
            .locator("[data-sofar]")
            .evaluateAll((all) =>
              all.map((e) => (e as HTMLElement).dataset.sofar),
            ),
        ).toEqual(["c4", "c3", "c2", "c1"].slice(-done));
        await expect(page.locator("[data-sofar] p")).toHaveCount(done * 2);
        // One note, one colour: its Keeper's element's, in the row and the list.
        const elements = await page.evaluate(() =>
          [
            "earth",
            "water",
            "shadow",
            "psychic",
            "light",
            "fire",
            "electric",
          ].map((element) => {
            const probe = document.createElement("i");
            probe.style.background = `var(--el-${element})`;
            document.querySelector(".wm-chips")!.append(probe);
            const { backgroundColor } = getComputedStyle(probe);
            probe.remove();
            return backgroundColor;
          }),
        );
        const fills = (notes: string) =>
          page
            .locator(notes)
            .evaluateAll((all) =>
              all.map((e) => getComputedStyle(e).backgroundColor),
            );
        expect((await fills(".wm-chips [data-wm-region]")).slice(0, 7)).toEqual(
          elements,
        );
        expect(await fills(".wm-sofar .wm-stamp")).toEqual(
          (await fills(".wm-chips [data-wm-region]")).slice(0, done).reverse(),
        );
        await expect(page.locator(".wm-sofar")).not.toContainText("undefined");
        await settle(page);
        const name = `sofar-${done}-${lang}-${size.name}`;
        await snap(page, info, name);
        expect(
          await layoutProblems(page, {
            phone,
            ...(size.inset ? { inset: size.inset } : {}),
          }),
        ).toEqual([]);
        await expectNoFontFallback(page, name);
        await expectMarksWhole(page, name);

        // A chapter's own page, and back.
        await page.click("[data-wm-region='1']");
        await expect(page.locator(".wm-spread")).toBeVisible();
        await expect(page.locator(".wm-sofar")).toHaveCount(0);
        await page.click("[data-wm-sofar]");
        await expect(page.locator(".wm-sofar")).toBeVisible();
        expect(errors).toEqual([]);
        await page.close();
      });

test("a player with no chapter finished has no such page", async ({ page }) => {
  await openStoryMap(
    page,
    "en",
    buildStoryState(
      NO_STORY_PROGRESS,
      [{ chapter: first.id, released: true }],
      STORY_CONTENT,
      STORY_CHAPTERS,
    ),
  );
  await page.click("[data-wm-tab='notebook']");
  await expect(page.locator(".wm-spread")).toBeVisible();
  await expect(page.locator("[data-wm-sofar], .wm-sofar")).toHaveCount(0);
});
