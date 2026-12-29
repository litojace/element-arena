import { test } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { COMIC_RUNS, label, openComic } from "./comic-reading";
import { bubbleProblemsAtOtherWidths, bubblePlaceProblems } from "./comic-bubble-widths";
import { settle } from "./helpers";
const evening = COMICS.find((c) => c.pages.some((p) => p.id === "the-bench"))!;
const at = (left: number, right: number) => ({
  ...evening,
  pages: evening.pages.filter((p) => p.id === "the-bench").map((p) => ({
    ...p,
    panels: p.panels.map((q) => ({ ...q, bubbles: q.bubbles!.map((b, i) => (i ? b : { ...b, left, right })) })),
  })),
});
for (const [left, right] of [[26, 44], [23, 47], [21, 49], [18, 52]])
for (const { lang, size } of COMIC_RUNS.filter((r) => r.size.width === 667 && r.lang === "ja"))
  test(`bench ${left} ${lang} ${label(size)}`, async ({ browser }) => {
    const { page, context } = await openComic(browser, at(left!, right!) as never, lang as never, size as never);
    await settle(page);
    await page.waitForTimeout(3500);
    const at1 = await bubblePlaceProblems(page);
    await page.screenshot({ path: `${process.env.KA_OUT}/bench-${left}-${lang}-${label(size)}.png` });
    console.log("BENCH", left, lang, label(size), JSON.stringify([...at1, ...(await bubbleProblemsAtOtherWidths(page))]));
    if (false) {
      const jpg = (await page.screenshot({ type: "jpeg", quality: 70 })).toString("base64");
      for (let p = 0; p < jpg.length; p += 3000) console.log(`JPG ${left} ${jpg.slice(p, p + 3000)}`);
    }
    await context.close();
  });
