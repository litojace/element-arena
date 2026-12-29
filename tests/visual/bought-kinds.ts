import { expect, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { openLobby, settle, skipTour } from "./helpers";
import { shopServer, taking, type ShopServer } from "./shop-server";

/**
 * One purchase of every kind the "It's yours!" popup shows, made the way a
 * player makes it: pick it in the Shop, Buy, confirm.
 */
export interface BoughtKind {
  name: string;
  server?: ShopServer;
  /** From the Lobby to the open confirmation. */
  ask(page: Page): Promise<void>;
}

const shopAt = async (page: Page, section: string) => {
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await page.click(`[data-ui-section="${section}"]`);
};
const pick = (page: Page, item: string) =>
  page
    .locator(`[data-fit-region=body] [data-ui-item="${item}"]`)
    .first()
    .click();
const skin = (name: string, champion: string, id: string): BoughtKind => ({
  name,
  async ask(page) {
    await shopAt(page, "skins");
    await page.click(`.fit-room [data-fit-fighter="${champion}"]`);
    await pick(page, id);
    await page.click(`[data-fit-buy="${id}"]`);
  },
});
/** One of the Galaxy set's pieces, or the set. */
const galaxy = (kind: string): BoughtKind => ({
  name: kind,
  async ask(page) {
    await shopAt(page, "collections");
    await page.click('[data-fit-collection="galaxy"]');
    await pick(page, `galaxy-${kind}`);
    await page.click(`[data-fit-buy="galaxy-${kind}"]`);
  },
});
const pet = (name: string, id: string, server?: ShopServer): BoughtKind => ({
  name,
  server,
  async ask(page) {
    await shopAt(page, "pets");
    await page.click(`[data-pet-species="${id.split("-")[1]}"]`);
    await page.click(`.pet-grid [data-pet-skin="${id}"]`);
    await page.click(`[data-pet-buy="${id}"]`);
  },
});

export const KINDS: BoughtKind[] = [
  skin("skin", "voltkit", "voltkit-hon-viet"),
  {
    name: "mythical",
    async ask(page) {
      await shopAt(page, "mythic");
      await page.locator('[data-fit-fighter="lumoth"]').first().click();
      await pick(page, "lumoth-starweaver");
      await page.locator('[data-fit-buy="lumoth-starweaver"]').first().click();
    },
  },
  ...["aura", "entrance", "victory", "frame", "set"].map(galaxy),
  {
    name: "cart",
    async ask(page) {
      await shopAt(page, "collections");
      await page.click('[data-fit-collection="galaxy"]');
      for (const slot of ["aura", "entrance", "victory", "frame"])
        await pick(page, `galaxy-${slot}`);
      await page.click('[data-ui-section="skins"]');
      await pick(page, "voltkit-hon-viet");
      await page.click("[data-fit-cart]");
      await page.click("[data-fit-buy-all]");
    },
  },
  {
    name: "roster",
    async ask(page) {
      await shopAt(page, "collections");
      await pick(page, "hon-viet-skins");
      await page.click('[data-fit-buy="hon-viet-skins"]');
    },
  },
  pet("pet", "pet-sproutling-grove", taking("pet-sproutling-classic")),
  pet("pet-asleep", "pet-quillpup-cometking"),
  {
    name: "den",
    async ask(page) {
      await page.click("#hub-den");
      await page.click('.den-tile[data-den="roof"]');
    },
  },
];

export interface Look {
  width: number;
  height: number;
  lang?: Locale;
  graphics?: "low" | "medium" | "high";
}

/** A page in the Lobby with coins to spend. */
export async function openRich(
  page: Page,
  kind: BoughtKind,
  look: Pick<Look, "lang" | "graphics"> = {},
) {
  await skipTour(page);
  await page.addInitScript(({ lang, graphics }) => {
    if (lang) localStorage.setItem("ea-locale", lang);
    if (graphics) localStorage.setItem("ea-graphics", graphics);
    (window as any).__dens = { den: "club", owned: [] };
    (window as any).__economyPatch = { balance: 90_000 };
  }, look);
  await shopServer(page, { balance: 90_000, ...kind.server });
  return openLobby(page);
}

/** Buy it: the popup is open and at rest. */
export async function buy(page: Page, kind: BoughtKind) {
  await kind.ask(page);
  await page.click("[data-ui-confirm-ok]");
  const popup = page.locator(".bought");
  await expect(popup).toBeVisible();
  await settle(page);
  await expect(popup).not.toHaveAttribute("data-held", "");
  return popup;
}
