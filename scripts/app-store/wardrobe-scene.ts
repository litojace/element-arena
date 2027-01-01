/**
 * The Wardrobe, for the App Store set: what a player owns, on the stage, so
 * neither picture shows a price (docs/app-store-screenshots.md).
 */
import { expect, type Page } from "@playwright/test";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { PET_SKINS } from "../../packages/shared/src/pets";
import { phone, type Scene } from "./scenes";

/** The look on the stage, and the pet: both can be had in the game. */
const WORN = process.env.WARDROBE_SKIN ?? "astrabun-goldmend";
const PET = "pet-quillpup-cometking";
/** All of its looks: a shelf long enough to scroll past its power's price. */
const PET_SHELF = PET_SKINS.filter((s) => s.species === "quillpup").map(
  (s) => s.id,
);

const skins = CHAMPION_SKINS.filter((s) =>
  s.id.startsWith(`${WORN.split("-")[0]}-`),
).map((i) => i.id);
if (!skins.includes(WORN))
  throw new Error(
    `app store shots: no skin "${WORN}"; it has ${skins.join(", ")}`,
  );

async function openWardrobe(page: Page) {
  // The Wardrobe opens on the player's own fighter.
  await page.addInitScript((id) => {
    (window as unknown as { __savedFighter: string }).__savedFighter = id;
  }, WORN.split("-")[0]);
  await shopServer(page, {
    owned: skins,
    pets: {
      pets: {
        quillpup: {
          adopted: true,
          trialUsed: true,
          powerUntil: new Date(Date.now() + 6 * 86_400_000).toISOString(),
        },
      },
      skins: PET_SHELF,
      active: "quillpup",
      wearing: { quillpup: PET },
    },
  });
  await openLobby(page);
  await phone(page);
  await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
  await expect(page.locator(".fit-room")).toBeVisible();
}

/** Stops when a price or an amount of coins can be seen. */
async function expectNoPrices(page: Page) {
  const seen = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".fit-room button")]
      .filter((b) => b.querySelector('[class*="coin"], [class*="price"]'))
      .filter((b) => {
        const box = b.getBoundingClientRect();
        const on = document.elementFromPoint(
          box.x + box.width / 2,
          box.y + box.height / 2,
        );
        return !!on && b.contains(on);
      })
      .map((b) => b.innerText.replace(/\s+/g, " ")),
  );
  if (seen.length)
    throw new Error(`app store shots: prices in sight: ${seen.join(", ")}`);
}

export const outfit: Scene = {
  name: "shop",
  caption: "",
  async capture(page) {
    await openWardrobe(page);
    const tile = page.locator(`.fit-room [data-ui-item="${WORN}"]`);
    await tile.click();
    await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(
      /is-ready/,
    );
    await settle(page);
    await page.waitForTimeout(1500);
  },
};

export const myPets: Scene = {
  name: "pets",
  caption: "",
  async capture(page) {
    await openWardrobe(page);
    await page.click('.fit-room [data-ui-mode="pets"]');
    await page.click('.fit-room [data-pet-species="quillpup"]');
    const look = page.locator(`button[data-pet-skin="${PET}"]`);
    await look.click();
    // The shelf from its heading down: the power's price goes off the top.
    await look.evaluate((el) =>
      el
        .closest(".pet-grid")!
        .previousElementSibling!.scrollIntoView({ block: "start" }),
    );
    await settle(page);
    await expectNoPrices(page);
    await page.waitForTimeout(1500);
  },
};
