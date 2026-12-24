import { expect, test } from "@playwright/test";
import { FINALE_COMICS } from "../helpers/finale-comics";
import { checkEveryPage, COMIC_RUNS, label, openComic } from "./comic-reading";

// The finale's comics, read whole and checked box by box as every listed
// comic is (story-comics-every.spec.ts, which takes them over once they are
// in comics.ts), in the same languages and sizes.
for (const comic of FINALE_COMICS)
  for (const { lang, size } of COMIC_RUNS)
    test(`${comic.id} reads whole in ${lang} at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(300_000);
      const { context, page, errors } = await openComic(
        browser,
        comic,
        lang,
        size,
      );
      try {
        const pages = await checkEveryPage(
          page,
          `${comic.id}-${lang}-${label(size)}`,
          size,
          { info, ends: comic },
        );
        expect(pages).toEqual(comic.pages.map((p) => p.id));
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
