import { expect, test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { fontFallbacks } from "../../tests/visual/font-fallback";

/** Every title with its own design, large on ink, and at a nameplate's real
 *  size on the three grounds a fight has (light, dark, green). */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"])
  test(`special titles ${lang}`, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width: 1400, height: 1034 },
      deviceScaleFactor: 2,
    });
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    await openLobby(page);
    const wide = await page.evaluate(async (here) => {
      const load = (p: string) => import(/* @vite-ignore */ p);
      const root = here.replace("/scripts/achievement-drafts", "");
      await load(`${here}/titles-page.css`);
      const { dressTitle, fitTitle } = await load(`${here}/titles.ts`);
      const { TITLE_DESIGNS } = await load(`${here}/title-designs.ts`);
      const { titleTag } = await load(`${root}/apps/client/src/title-tag.ts`);
      const host = document.createElement("div");
      host.id = "specials";
      host.style.cssText =
        "position:fixed;inset:0;z-index:99999;display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;grid-auto-rows:48px;align-items:stretch;padding-top:22px;background:#17171b";
      const wide: [string, number][] = [];
      for (const name of Object.keys(TITLE_DESIGNS))
        ["#17171b", "#d9cba6", "#33343c", "#7fa35a"].forEach((ground, i) => {
          const cell = document.createElement("div");
          cell.className = i ? "battle-nameplate" : "";
          cell.style.cssText = `display:grid;place-items:center;justify-content:center;position:static;transform:none;opacity:1;max-width:none;background:${ground};font-size:${i ? 11 : 22}px`;
          cell.innerHTML = titleTag(name, null, { still: true, scene: !!i });
          const tag = cell.firstElementChild as HTMLElement;
          dressTitle(tag, 1);
          host.append(cell);
          if (i === 1) {
            document.body.append(host);
            fitTitle(tag);
            wide.push([
              `${tag.querySelector(".tt-words")!.textContent} ${tag.dataset.tight ?? ""}`,
              Math.round(tag.getBoundingClientRect().width),
            ]);
          }
        });
      return wide;
    }, HERE);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/special-${lang}.png` });
    const wrong = await fontFallbacks(page, { within: "#specials" } as never);
    wide.sort((a, b) => b[1] - a[1]);
    console.log(
      `WIDE ${lang} ${JSON.stringify(wide.slice(0, 3))} FALLBACK ${JSON.stringify(wrong).slice(0, 200)}`,
    );
    expect(wide[0][1]).toBeLessThanOrEqual(220);
    await page.close();
  });
