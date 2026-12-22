import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openComic, openOver } from "./comic-reading";
import { COMICS } from "../../apps/client/src/story/comic/comics";
// PANELS=ch2.opening/tidefin,ch2.slide/again LOOKS=today,a,b LANGS=vi OUT=...
const PANELS = (process.env.PANELS ?? "").split(",").filter(Boolean);
const LOOKS = (process.env.LOOKS ?? "today,a,b").split(",");
const OUT = process.env.OUT!;
const [W, H] = (process.env.SIZE ?? "667x375").split("x").map(Number);
mkdirSync(OUT, { recursive: true });
for (const lang of (process.env.LANGS ?? "vi").split(","))
    test(`${lang}`, async ({ browser }) => {
      test.setTimeout(900_000);
      const byComic = new Map<string, string[]>();
      for (const p of PANELS) {
        const [c, page] = p.split("/");
        const all = COMICS.find((k) => k.id === c)!.pages.map((x) => x.id);
        byComic.set(c, page === "*" ? all : [...(byComic.get(c) ?? []), page]);
      }
      const ids = [...byComic.keys()];
      const { page, context, errors } = await openComic(browser, ids[0], lang as any, { width: W, height: H, phone: W < 1000 });
      // Opened again with Reduce motion: every figure stands at its last pose.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(500);
      await openOver(page, ids[0]);
      // A hum or a snore has drifted off by the time a panel rests.
      await page.addStyleTag({ content: ".story-comic .sc-sound.is-drift{opacity:0!important;animation:none!important}.story-comic .sc-live{display:none!important}.story-comic .is-current .sc-actor{visibility:visible!important}" });
      for (const [i, id] of ids.entries()) {
        if (i) {
          await page.evaluate(() => document.querySelector(".story-comic")?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
          await page.keyboard.press("Escape");
          await openOver(page, id);
        }
        await page.waitForTimeout(300);
        for (const look of LOOKS) for (const p of byComic.get(id)!) {
          // The page itself, shown whole: no reading through the others.
          await page.evaluate((p) => {
            const root = document.querySelector(".story-comic")!;
            for (const e of root.querySelectorAll<HTMLElement>(".sc-page")) {
              const on = e.dataset.page === p || e.id === p;
              e.classList.toggle("is-current", on);
              e.querySelectorAll(".sc-panel").forEach((x) => x.classList.toggle("is-shown", on));
            }
          }, p);
          {
            const wrong = await page.evaluate(async ({ look, from }) => {
              const root = document.querySelector<HTMLElement>(".story-comic")!;
              if (look !== "today") {
                (window as any).__balloon = look; (window as any).__shownOnly = true;
                const t0 = performance.now();
                (await import(/* @vite-ignore */ from)).fitBubbles(root);
                (window as any).__ms = performance.now() - t0;
              }
              await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
              root.getAnimations({ subtree: true }).forEach((a) => { if (a.effect?.getComputedTiming().iterations !== Infinity) a.finish(); });
              await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
              (window as any).__balloon = undefined;
              return (window as any).__ms;
            }, { look, from: `/@fs${process.cwd()}/apps/client/src/story/comic/comic-bubbles.ts` });
            await page.locator(".story-comic .sc-pages").screenshot({ path: `${OUT}/${id}-${p}-${lang}-${look}.png`, animations: "allow" });
            if (process.env.VERBOSE) console.log(id, p, lang, look, Math.round(wrong ?? 0), "ms for the whole comic");
          }
        }
      }
      if (errors.length) console.log(errors.join("\n"));
      await context.close();
    });
