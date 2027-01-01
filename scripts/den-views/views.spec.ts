// The real Lobby, every den, every size, one to four fighters: what
// playwright.config.ts here says how to run.
import { test, type Page } from "@playwright/test";
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import {
  DEN_SCREENS,
  openLobbyAt,
  partyOf,
  showDenNow,
  standsStill,
  stageNow,
} from "../../tests/visual/den-stage";

const out = process.env.DEN_VIEWS ?? "test-results/den-views/out";
const some = (name: string) => process.env[name]?.split(",");
const dens = DEN_IDS.filter((id) => some("DENS")?.includes(id) ?? true);
const counts = some("PARTY")?.map(Number) ?? [1, 2, 3, 4];

/** Lays a picture of the whole drawing (PNG, x -400..2000, y -300..1000) over
 * the den: a room not built into the game yet. */
async function layOver(page: Page, file: string) {
  await page.evaluate(
    (href) => {
      const planes = document.querySelectorAll<SVGSVGElement>("#lobby-den svg");
      if (!planes.length) throw new Error("den-views: the Lobby shows no den");
      planes.forEach((svg, i) => {
        svg.replaceChildren();
        if (i) return;
        const image = document.createElementNS(svg.namespaceURI, "image");
        for (const [k, v] of Object.entries({
          href,
          x: "-400",
          y: "-300",
          width: "2400",
          height: "1300",
        }))
          image.setAttribute(k, v);
        svg.append(image);
      });
    },
    `data:image/png;base64,${readFileSync(file).toString("base64")}`,
  );
  await page.waitForTimeout(400);
}

for (const size of DEN_SCREENS) {
  const name = `${size.width}x${size.height}`;
  if (some("SIZES") && !some("SIZES")!.includes(name)) continue;
  test(`the dens at ${name}`, async ({ browser }) => {
    mkdirSync(out, { recursive: true });
    const { context, page } = await openLobbyAt(browser, size);
    // "Pal joined your party!" would lie over the room.
    await page.addStyleTag({
      content: "#toast { display: none !important }",
    });
    if (process.env.BARE)
      await page.addStyleTag({
        content: `.lobby-layer > :not(.lobby-backdrop), body > :not(:has(.lobby-backdrop)) { visibility: hidden !important }`,
      });
    for (const count of counts) {
      await partyOf(page, count);
      for (const den of dens) {
        await showDenNow(page, den);
        if (process.env.LAID) await layOver(page, process.env.LAID);
        await standsStill(page);
        const at = await stageNow(page);
        appendFileSync(
          `${out}/measured.jsonl`,
          JSON.stringify({ size: name, den, count, ...at }) + "\n",
        );
        await page.screenshot({
          path: `${out}/${den}-${name}-p${count}.jpg`,
          type: "jpeg",
          quality: 88,
        });
      }
    }
    await context.close();
  });
}

/**
 * The whole painted drawing, past its box (camera.ts DEN_BOUNDS), one px to
 * a unit.
 */
test("the whole drawings", async ({ browser }) => {
  test.skip(!process.env.WHOLE, "WHOLE=1 draws them");
  mkdirSync(out, { recursive: true });
  const { context, page } = await openLobbyAt(browser, {
    width: 2400,
    height: 1300,
    touch: false,
  });
  await page.addStyleTag({
    content: `body > :not(#whole-den) { display: none !important }`,
  });
  await page.evaluate(() => {
    document.getElementById("lobby-den")!.id = "";
    const frame = document.createElement("div");
    frame.id = "whole-den";
    frame.className = "lobby-backdrop";
    frame.style.cssText = "position:fixed;inset:0";
    frame.innerHTML = `<div class="den-art is-still" id="lobby-den"></div>`;
    document.body.append(frame);
  });
  await page.addStyleTag({
    // y 720 stands at the bottom, drawn at 1.8: back to 1, and up by 280.
    content: `#lobby-den > :is(svg, .den-plane) { transform: translateY(-280px) scale(${1 / 1.8}) !important }`,
  });
  for (const den of dens) {
    await showDenNow(page, den);
    await page.waitForTimeout(300);
    await page.screenshot({
      path: `${out}/whole-${den}.jpg`,
      type: "jpeg",
      quality: 90,
    });
  }
  await context.close();
});
