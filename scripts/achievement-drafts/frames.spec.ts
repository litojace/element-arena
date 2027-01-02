import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";

/** The frames' sketches, large and at the size a list shows them. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
test("frames", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 1080 },
    deviceScaleFactor: 2,
  });
  await skipTour(page);
  await openLobby(page);
  await page.evaluate(async (here) => {
    const { framesSheet } = await import(
      /* @vite-ignore */ `${here}/frames.ts`
    );
    const host = document.createElement("div");
    host.style.cssText =
      "position:fixed;inset:0;z-index:99999;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;background:#141417";
    host.innerHTML = framesSheet();
    document.body.append(host);
  }, HERE);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/frames.png` });
  await page.close();
});
