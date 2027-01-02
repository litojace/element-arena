import { expect, test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { fontFallbacks } from "../../tests/visual/font-fallback";

/**
 * Every title of the game in six languages, dressed in both directions at a
 * nameplate's size: how wide it gets, that nothing of it is cut, and that
 * every word is in the theme's own fonts.
 */
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
const OUT = process.env.OUT || "test-results/achievement-drafts";
for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"])
  test(`titles in ${lang}`, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 900 },
      deviceScaleFactor: 2,
    });
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    await openLobby(page);
    const { widths, titles } = await page.evaluate(async (here) => {
      const load = (p: string) => import(/* @vite-ignore */ p);
      const root = here.replace("/scripts/achievement-drafts", "");
      const { dressTitle, fitTitle } = await load(`${here}/titles.ts`);
      await load(`${here}/titles-page.css`);
      await load(`${here}/places.css`);
      const { titleTag } = await load(`${root}/apps/client/src/title-tag.ts`);
      const { TITLE_TIER_ROWS } = await load(
        `${root}/packages/shared/src/title-tier.ts`,
      );
      const host = document.createElement("div");
      host.id = "title-words";
      host.className = "battle-nameplate";
      host.style.cssText =
        "position:fixed;inset:0;z-index:99999;overflow:auto;background:#b9c98f;display:flex;flex-wrap:wrap;gap:12px 14px;align-content:flex-start;padding:16px;font-size:11px;transform:none;max-width:none;white-space:nowrap";
      document.body.append(host);
      const out = [];
      for (const d of [0, 1, 2])
        for (const { name } of TITLE_TIER_ROWS) {
          const cell = document.createElement("span");
          cell.innerHTML = titleTag(name, "#a7b3c6", {
            scene: true,
            still: true,
          });
          const tag = cell.firstElementChild as HTMLElement;
          host.append(cell);
          if (d && dressTitle(tag, d)) fitTitle(tag);
          out.push({
            d,
            tier: tag.dataset.tier,
            tight: tag.dataset.tight ?? "",
            words: tag.innerText.split("\n").pop(),
            width: Math.round(tag.getBoundingClientRect().width),
          });
        }
      return { widths: out, titles: TITLE_TIER_ROWS.length };
    }, HERE);
    for (const d of [0, 1, 2]) {
      const widest = widths
        .filter((w) => w.d === d)
        .sort((a, b) => b.width - a.width)[0];
      console.log(
        `WIDE ${lang} ${d}: ${widest.width}px ${widest.tier} "${widest.words}", over 220: ${widths.filter((w) => w.d === d && w.width > 220).length}, tighter: ${widths.filter((w) => w.d === d && w.tight === "1").length}, smaller letters: ${widths.filter((w) => w.d === d && w.tight === "2").length}`,
      );
    }
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/words-${lang}.png` });
    const wrong = await fontFallbacks(page, {
      within: "#title-words",
    } as never);
    console.log(`FALLBACK ${lang}: ${JSON.stringify(wrong).slice(0, 300)}`);
    expect(widths.length).toBe(titles * 3);
    await page.close();
  });
