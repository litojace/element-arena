/**
 * The Wardrobe, for the App Store set: what a player owns, on the stage, so
 * neither picture shows a price (docs/app-store-screenshots.md).
 */
import { expect, type Page } from "@playwright/test";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { phone, type Scene } from "./scenes";

/** The look on the stage, and the pet: both can be had in the game. */
const WORN = process.env.WARDROBE_SKIN ?? "pyranda-goldmend";
const PET = "pet-quillpup-cometking";

const skins = CHAMPION_SKINS.filter((s) =>
  s.id.startsWith(`${WORN.split("-")[0]}-`),
).map((i) => i.id);
if (!skins.includes(WORN))
  throw new Error(
    `app store shots: no skin "${WORN}"; it has ${skins.join(", ")}`,
  );

async function openWardrobe(page: Page) {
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
      skins: [PET],
      active: "quillpup",
      wearing: { quillpup: PET },
    },
  });
  await openLobby(page);
  await phone(page);
  await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
  await expect(page.locator(".fit-room")).toBeVisible();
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
    await page.click(`button[data-pet-skin="${PET}"]`);
    await settle(page);
    await page.waitForTimeout(1500);
  },
};
