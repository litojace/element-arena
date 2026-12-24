import { test } from "@playwright/test";
import { appendFileSync } from "node:fs";
import type { Locale } from "../../apps/client/src/i18n/all";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { openComic, openOver, showWholePage, stepOnce } from "./comic-reading";
import { ISLAND } from "./ui-measure";
// Bubbles whose middle hangs over somebody who isn't their speaker, once settled.
const ids = process.env.SWEEP!.split(",");
for (const w of (process.env.SIZES ?? "667").split(","))
  for (const lang of process.env.LANGS!.split(",") as Locale[])
    test(`${lang} ${w}`, async ({ browser }) => {
      test.setTimeout(900_000);
      const size = w === "667" ? { width: 667, height: 375, phone: true } : { width: 852, height: 393, phone: true, inset: ISLAND };
      const { context, page } = await openComic(browser, ids[0], lang, size);
      for (const [i, id] of ids.entries()) {
        const comic = COMICS.find((c) => c.id === id)!;
        const replies = comic.pages.flatMap((p) => (p.replies ?? []).map((r) => r.id));
        for (const [r, reply] of (replies.length ? replies : [undefined]).entries()) {
          if (i || r) await openOver(page, id);
          for (;;) {
            await showWholePage(page);
            const pid = await page.locator(".story-comic").getAttribute("data-page");
            await page.waitForTimeout(250);
            const found = await page.evaluate(() => {
              const out: string[] = [];
              for (const panel of document.querySelectorAll<HTMLElement>(".story-comic .sc-page.is-current .sc-panel")) {
                const F = panel.getBoundingClientRect();
                const figs = [...panel.querySelectorAll<HTMLCanvasElement>("canvas.sc-actor")]
                  .filter((f) => Number(f.style.opacity || 1) >= 0.1 && !f.classList.contains("is-faded"))
                  .map((f) => { const r = f.getBoundingClientRect(); return { who: f.dataset.who!, actor: f.dataset.actor, x: r.x + r.width / 2, w: r.width, top: r.top, bottom: r.bottom }; })
                  .filter((f) => f.x > F.left && f.x < F.right);
                const bs = [...panel.querySelectorAll<HTMLElement>(".sc-bubble")];
                bs.forEach((b, i) => {
                  const parts = [...panel.querySelectorAll<SVGGElement>(`.sc-part.is-paper[data-index="${b.dataset.index}"]`)];
                  const body = parts.flatMap((p) => [...p.querySelectorAll<SVGPathElement>("path")]).find((p) => !p.classList.contains("sc-tail"));
                  if (!body) return;
                  const r = body.getBoundingClientRect();
                  const x = r.x + r.width / 2, y = r.y + r.height / 2;
                  const isOwn = (f: (typeof figs)[0]) => (b.dataset.from !== undefined ? f.actor === b.dataset.from : f.who === b.dataset.who || f.who === b.dataset.with);
                  const over = figs.filter((f) => Math.abs(f.x - x) < f.w * 0.4 && f.bottom > y);
                  if (!over.length || over.some(isOwn)) return;
                  const tail = parts.at(-1)!.querySelector(".sc-tail") && !(bs[i + 1]?.dataset.who === b.dataset.who && bs[i + 1]?.dataset.from === b.dataset.from);
                  out.push(`${tail ? "tail" : "NO TAIL"}${b.classList.contains("is-named") ? " named" : ""} over ${over.map((f) => f.who)} (${b.dataset.who}): ${b.querySelector(".sc-words")!.textContent!.slice(0, 40)}`);
                });
              }
              return out;
            });
            for (const f of found) appendFileSync(process.env.LOG!, `${id} ${pid} ${lang} ${w}: ${f}\n`);
            const any = page.locator(".story-comic .sc-reply");
            const asks = page.locator(`.story-comic .sc-reply${reply ? `[data-reply="${reply}"]` : ""}`);
            if (await any.count()) await ((await asks.count()) ? asks : any).first().click();
            else if (await page.locator(".story-comic .sc-next").isVisible())
              await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
            if (!(await page.locator(".story-comic:not(.is-closing)").count())) break;
          }
        }
      }
      await context.close();
    });
