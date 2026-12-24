import { test } from "@playwright/test";
import { appendFileSync } from "node:fs";
import type { Locale } from "../../apps/client/src/i18n/all";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { label, openComic, openOver, pageProblems, showWholePage, stepOnce, type Size } from "./comic-reading";
import { ISLAND } from "./ui-measure";
// SWEEP=ch3.row,… LANGS=en,… SIZES=667,852,1440 LOG=file: every fault, not the first.
const ids = (process.env.SWEEP ?? "").split(",");
const SIZES: Record<string, Size> = {
  667: { width: 667, height: 375, phone: true },
  844: { width: 844, height: 390, phone: true },
  852: { width: 852, height: 393, phone: true, inset: ISLAND },
  960: { width: 960, height: 411, phone: true },
  1440: { width: 1440, height: 900, phone: false },
};
for (const s of (process.env.SIZES ?? "667").split(","))
  for (const lang of (process.env.LANGS ?? "en").split(",") as Locale[])
    test(`${lang} ${s}`, async ({ browser }) => {
      test.setTimeout(900_000);
      const size = SIZES[s];
      const { context, page, errors } = await openComic(browser, ids[0], lang, size);
      for (const [i, id] of ids.entries()) {
        const comic = COMICS.find((c) => c.id === id)!;
        const replies = comic.pages.flatMap((p) => (p.replies ?? []).map((r) => r.id));
        for (const [r, reply] of (replies.length ? replies : [undefined]).entries()) {
          if (i || r) await openOver(page, id);
          for (;;) {
            await showWholePage(page);
            const pid = await page.locator(".story-comic").getAttribute("data-page");
            // SETTLE=1: until its motion is over too.
            const at = comic.pages.find((p) => p.id === pid)!;
            if (process.env.SETTLE) await page.waitForTimeout(Math.max(...at.panels.map((p) => p.ms)) + 400);
            const found = await pageProblems(page, size);
            if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${id}-${reply ?? ""}-${pid}-${lang}-${s}.png` });
            for (const f of found) appendFileSync(process.env.LOG!, `${id} ${pid} ${lang} ${label(size)}: ${f}\n`);
            const asks = page.locator(`.story-comic .sc-reply${reply ? `[data-reply="${reply}"]` : ""}`);
            const any = page.locator(".story-comic .sc-reply");
            if (await any.count()) await ((await asks.count()) ? asks : any).first().click();
            else if (await page.locator(".story-comic .sc-next").isVisible())
              await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
            if (!(await page.locator(".story-comic:not(.is-closing)").count())) break;
          }
        }
      }
      for (const e of errors) appendFileSync(process.env.LOG!, `ERROR ${lang} ${s}: ${e}\n`);
      await context.close();
    });
