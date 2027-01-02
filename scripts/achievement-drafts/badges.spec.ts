import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";

/** The badges, both directions: large, and at the Lobby's 18 and 22 px. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
test("badges", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 1200 },
    deviceScaleFactor: 2,
  });
  await skipTour(page);
  await openLobby(page);
  await page.evaluate(async (here) => {
    const load = (p: string) => import(/* @vite-ignore */ `${here}/${p}`);
    const { tierBadge, titleBadge } = await load("title-badges.ts");
    const { TITLE_DESIGNS } = await load("title-designs.ts");
    const tiers = ["common", "rare", "epic", "legendary", "mythic"];
    const row = (badges: string[], px: number) =>
      `<div style="display:flex;gap:${Math.round(px / 4)}px;padding:8px 14px;background:${px > 30 ? "#222329" : "linear-gradient(90deg,#d9a566 0 50%,#4a3528 50%)"}">${badges.map((b) => b.replace("<svg ", `<svg style="width:${px}px;height:${px}px;flex:none" `)).join("")}</div>`;
    const host = document.createElement("div");
    host.style.cssText =
      "position:fixed;inset:0;z-index:99999;display:grid;align-content:start;gap:8px;padding:10px;background:#141417";
    host.innerHTML = [1, 2]
      .map((d) => {
        const plain = [
          ...tiers.map((t) => tierBadge(t, d)),
          titleBadge("Founder", d),
        ];
        const own = Object.keys(TITLE_DESIGNS).map((n) => titleBadge(n, d));
        return (
          row(plain, 96) +
          row([...plain, ...plain], 22) +
          row([...plain, ...plain], 18) +
          row(own.slice(0, 11), 84) +
          row(own.slice(11), 84) +
          row([...own, ...own], 22) +
          row([...own, ...own], 18)
        );
      })
      .join("");
    document.body.append(host);
  }, HERE);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/badges.png` });
  await page.close();
});
