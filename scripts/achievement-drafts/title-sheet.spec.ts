import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";

/** All five tiers, today beside both directions, large and at real sizes. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
const TITLES: [string, string][] = [
  ["First Victory", "#9ee6a8"],
  ["Cragbreaker", "#e5bc73"],
  ["Mountain Conqueror", "#ffcf66"],
  ["Lone Mountain", "#c9a46a"],
  ["Stormbreaker of the Spire", "#8edfff"],
  ["Founder", "#8c9bff"],
];
test("titles", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1320, height: 760 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
  await openLobby(page);
  await page.evaluate(
    async ({ here, titles }) => {
      const load = (p: string) => import(/* @vite-ignore */ p);
      await load(`${here}/titles-page.css`);
      const { dressTitle } = await load(`${here}/titles.ts`);
      const { titleTag } = await load(
        "/@fs" +
          here.slice(4).replace(/scripts\/achievement-drafts$/, "") +
          "apps/client/src/title-tag.ts",
      );
      const host = document.createElement("div");
      host.id = "sheet";
      host.style.cssText =
        "position:fixed;inset:0;z-index:99999;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;align-items:center;justify-items:center;background:linear-gradient(#17171b 0 50%,#b9c98f 50%)";
      for (const scale of [20, 11])
        for (const [name, color] of titles)
          for (const d of [0, 1, 2]) {
            const cell = document.createElement("div");
            cell.innerHTML = titleTag(name, color, {
              still: true,
              scene: scale < 20,
            });
            const tag = cell.firstElementChild as HTMLElement;
            cell.style.fontSize = tag.style.fontSize = `${scale}px`;
            tag.style.lineHeight = "1.6";
            if (d) {
              if (!tag.dataset.look) tag.style.lineHeight = "";
              dressTitle(tag, d);
              tag.style.fontSize = tag.dataset.look ? `${scale}px` : "";
            }
            host.append(cell);
          }
      document.body.append(host);
    },
    { here: HERE, titles: TITLES },
  );
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/titles.png` });
  await context.close();
});
