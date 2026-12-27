import { test } from "@playwright/test";
import { appendFileSync } from "node:fs";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { bubbleOverProblems } from "./comic-bubble-over";
import { bubbleProblems } from "./comic-bubble-problems";
import { placeAt } from "./comic-bubble-widths";
import { readingOrderProblems } from "./comic-reading-order";
import { openComic, openOver, pageProblems, showWholePage, stepOnce } from "./comic-reading";
import { settle } from "./helpers";
// AT=comic:page, TRY=JSON [{name, b:{0:{left..}}, camera:{}, actors:{i:{}}}], LANGS, SIZES, OUT.
const [comicId, pageId] = process.env.AT!.split(":");
const TRY = JSON.parse(process.env.TRY ?? '[{"name":"now"}]') as any[];
const SIZE: any = {
  "667": { width: 667, height: 375, phone: true },
  "844": { width: 844, height: 390, phone: true },
  "852": { width: 852, height: 393, phone: true, inset: { left: 59, right: 59, bottom: 21, top: 0 } },
  "1440": { width: 1440, height: 900, phone: false },
};
const WIDTHS = process.env.FEW ? [0.97, 0.98, 0.99, 1, 1.01, 1.02, 1.03] : [0.96, 0.97, 0.975, 0.98, 0.985, 0.99, 0.995, 1, 1.005, 1.01, 1.015, 1.02, 1.025, 1.03, 1.04];
for (const lang of (process.env.LANGS ?? "en,vi,es,zh-Hans,ja,ko").split(","))
  for (const size of (process.env.SIZES ?? "667").split(","))
    test(`tune ${lang} ${size}`, async ({ browser }) => {
      test.setTimeout(1_500_000);
      const made = TRY.map((t) => {
        const comic = JSON.parse(JSON.stringify(COMICS.find((c) => c.id === comicId)));
        const panel = comic.pages.find((p: any) => p.id === pageId).panels[0];
        for (const [i, b] of Object.entries(t.b ?? {})) Object.assign(panel.bubbles[+i], b);
        for (const [i, a] of Object.entries(t.actors ?? {})) { const { spot, ...rest } = a as any; Object.assign(panel.actors[+i], rest); Object.assign(panel.actors[+i].spot, spot); }
        if (t.camera) Object.assign(panel.camera, t.camera);
        return { name: t.name, comic };
      });
      const { context, page } = await openComic(browser, made[0].comic, lang as any, SIZE[size]);
      for (const [n, { name, comic }] of made.entries()) {
        if (n) await openOver(page, comic);
        for (;;) {
          await showWholePage(page);
          if ((await page.locator(".story-comic").getAttribute("data-page")) === pageId) break;
          const replies = page.locator(".story-comic .sc-reply");
          const named = page.locator(`.story-comic .sc-reply[data-reply="${process.env.REPLY}"]`);
          if (await replies.count()) await ((await named.count()) ? named : replies.first()).click();
          else await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
        }
        await settle(page);
        const where = await page.evaluate(() => {
          const panel = document.querySelector(".sc-page.is-current .sc-panel")!; const f = panel.getBoundingClientRect();
          const at = (e: Element) => { const r = e.getBoundingClientRect(); return `${(((r.x + r.width / 2 - f.x) / f.width) * 100).toFixed(1)}±${((r.width / f.width) * 50).toFixed(1)}/${(((r.y - f.y) / f.height) * 100).toFixed(0)}-${(((r.bottom - f.y) / f.height) * 100).toFixed(0)}`; };
          return "who " + [...panel.querySelectorAll<HTMLElement>(".sc-actor")].map((e) => e.dataset.who + " " + at(e)).join(", ") + " | bubbles " + [...panel.querySelectorAll(".sc-bubble")].map(at).join(", ");
        });
        const bad = new Map<string, string[]>();
        for (const p of await pageProblems(page, SIZE[size])) bad.set(p.slice(0, 90), ["page"]);
        await page.screenshot({ path: `${process.env.OUT}/${pageId}-${name}-${lang}-${size}.png` });
        for (const w of WIDTHS) {
          await placeAt(page, w);
          await settle(page);
          for (const p of [...(await bubbleProblems(page)), ...(await readingOrderProblems(page)), ...(await bubbleOverProblems(page))]) {
            const k = p.slice(0, 90);
            bad.set(k, [...(bad.get(k) ?? []), String(w)]);
          }
        }
        await placeAt(page, 1);
        appendFileSync(`${process.env.OUT}/result.txt`, `${pageId} ${name} ${lang} ${size}: ${bad.size ? [...bad].map(([k, v]) => `\n    ${k}  @${v.join(",")}`).join("") : "clean"}\n    [${where}]\n`);
        await page.evaluate(() => (document.querySelector(".story-comic .sc-skip") as HTMLElement)?.click());
        await page.locator(".story-comic").waitFor({ state: "detached", timeout: 15000 }).catch(() => {});
      }
      await context.close();
    });
