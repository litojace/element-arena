import { expect, test } from "@playwright/test";
import { FINALE_COMICS } from "../helpers/finale-comics";
import { checkEveryPage, label, openComic, type Size } from "./comic-reading";

// The finale's comics, read whole and checked box by box as every listed
// comic is (story-comics-every.spec.ts, which takes them over once they are
// in comics.ts). In English only while their other words are being
// translated.
const SIZES: Size[] = [
  { width: 667, height: 375, phone: true },
  { width: 844, height: 390, phone: true },
];

for (const comic of FINALE_COMICS)
  for (const size of SIZES)
    test(`${comic.id} reads whole at ${label(size)}`, async ({
      browser,
    }, info) => {
      test.setTimeout(300_000);
      const { context, page, errors } = await openComic(
        browser,
        comic,
        "en",
        size,
      );
      try {
        const pages = await checkEveryPage(
          page,
          `${comic.id}-${label(size)}`,
          size,
          { info, ends: comic },
        );
        expect(pages).toEqual(comic.pages.map((p) => p.id));
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
