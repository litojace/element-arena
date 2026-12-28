import { expect, test } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import type { MessageKey } from "../../apps/client/src/i18n";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { openComic, showWholePage, type Size } from "./comic-reading";

// However long a reply is, it stays inside its own button and clear of Back
// (LEAD, 22 Dec: in Vietnamese a reply at chapter 5's pond was cut on both
// sides and ran over Back). Every reply of every comic, and one no comic
// should ever have, in all six languages at the smallest phone.
const SMALLEST: Size = { width: 667, height: 375, phone: true };
/** A bubble's line, about twice as long as any reply. */
const TOO_LONG: MessageKey = "story.ch5.dojo.aBitWorried";
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];

const asked = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.replies
      ? [{ id: `${comic.id}/${page.id}`, replies: page.replies }]
      : [],
  ),
);
/** Nothing but the replies: a page each, on a plain panel. */
const ALL_REPLIES: Comic = {
  id: "test.replies",
  place: { before: "t1" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    ...asked,
    {
      id: "too-long",
      replies: [
        { id: "a", line: TOO_LONG },
        { id: "b", line: TOO_LONG },
      ],
    },
  ].map((page) => ({
    ...page,
    panels: [{ backdrop: "close", width: 1, ms: 100, actors: [] }],
  })),
};

for (const lang of LANGS)
  test(`every reply stays in its button and off Back in ${lang}`, async ({
    browser,
  }) => {
    const { context, page, errors } = await openComic(
      browser,
      ALL_REPLIES,
      lang,
      SMALLEST,
    );
    const problems: string[] = [];
    for (const { id } of ALL_REPLIES.pages) {
      const comic = page.locator(".story-comic");
      await expect(comic).toHaveAttribute("data-page", id);
      await showWholePage(page);
      problems.push(
        ...(await page.evaluate((id) => {
          const out: string[] = [];
          const R = (e: Element | Range) => e.getBoundingClientRect();
          const back = R(document.querySelector(".story-comic .sc-back")!);
          for (const b of document.querySelectorAll(".story-comic .sc-reply")) {
            const label = b.querySelector("span")!;
            const range = document.createRange();
            range.selectNodeContents(label);
            const [box, words] = [R(b), R(range)];
            const say = (what: string) =>
              out.push(`${id}: ${what}: ${label.textContent}`);
            if (
              words.left < box.left + 6 ||
              words.right > box.right - 6 ||
              words.top < box.top ||
              words.bottom > box.bottom
            )
              say("words leave their button");
            if (Math.min(box.left, words.left) < back.right + 6)
              say("runs over Back");
            if (box.right > innerWidth || box.bottom > innerHeight)
              say("leaves the screen");
          }
          return out;
        }, id)),
      );
      await page.locator(".story-comic .sc-reply").first().click();
    }
    expect(problems).toEqual([]);
    expect(errors).toEqual([]);
    await context.close();
  });
