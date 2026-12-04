/**
 * The website's pictures of the pets and the dens (docs/website.md, "Round
 * 7"): each pet species on the Shop's Pets stage, and the Lobby standing in
 * each of the eight dens, from the real client in the visual harness.
 *
 *   npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/extras.spec.ts
 *   python3 apps/site/tools/make-scenes.py extras
 *
 * Writes site-clips/extras/pet-<skin>.png and den-<id>.png.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";

const OUT = "site-clips/extras";
mkdirSync(OUT, { recursive: true });

/** The look each species wears on the website: its rarest, showiest skin. */
export const PET_SHOWCASE = {
  sproutling: "pet-sproutling-worldseed",
  quillpup: "pet-quillpup-cometking",
  shellkin: "pet-shellkin-leviathan",
} as const;

for (const [species, skin] of Object.entries(PET_SHOWCASE))
  test(`pet ${skin}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 3,
    });
    const page = await context.newPage();
    await shopServer(page, {
      balance: 5000,
      pets: {
        pets: { [species]: { adopted: true, trialUsed: true } },
        skins: [skin],
        active: species,
        wearing: { [species]: skin },
      },
    });
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('[data-ui-section="pets"]');
    await page.click(`.pet-card[data-pet-species="${species}"]`);
    // It wears the skin, so the stage shows it; a tile picks it otherwise.
    const show = page.locator(".pet-stage-show");
    if ((await show.getAttribute("data-pet-stage")) !== skin)
      await page.locator(`.pet-grid [data-pet-skin="${skin}"]`).click();
    await expect(show).toHaveAttribute("data-pet-stage", skin);
    await settle(page);
    await page.waitForTimeout(800);
    await page.locator(".pet-stage").screenshot({
      path: `${OUT}/pet-${skin}.png`,
      animations: "disabled",
    });
    await context.close();
  });

for (const den of DEN_IDS)
  test(`den ${den}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript((den) => {
      (window as any).__dens = { den, owned: [den] };
    }, den);
    await openLobby(page);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const el = document.getElementById("lobby-den")!;
          return el.querySelector(":scope > svg") ? el.dataset.den : undefined;
        }),
      )
      .toBe(den);
    await settle(page);
    // The den and the fighter standing in it, nothing else: no buttons, and
    // never the coins on the top bar (the website names no amount of the
    // game's money, owner 27 Nov).
    await page.addStyleTag({
      content: `body * { visibility: hidden !important; }
        .lobby-backdrop, .lobby-backdrop *, #lobby-fighter-art, #lobby-fighter-art *, .lobby-floor { visibility: visible !important; }`,
    });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/den-${den}.png` });
    await context.close();
  });
