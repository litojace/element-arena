import { expect, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import {
  BUNDLE_BY_ID,
  CHAMPION_SKIN_BY_ID,
} from "../../packages/shared/src/shop";
import { openLobby, settle, skipTour } from "./helpers";
import { shopServer, taking, type ShopServer } from "./shop-server";

/**
 * One purchase of every kind the "It's yours!" popup shows, made the way a
 * player makes it: pick it in the Shop, Buy, confirm.
 */
export interface BoughtKind {
  name: string;
  server?: ShopServer;
  /** From the Lobby or the open Shop to the confirmation. */
  ask(page: Page): Promise<void>;
  /** What the gold button puts on, as the fake server records it. Unset: it
   *  can't be worn yet. */
  wears?: unknown[][];
  /** How many small pictures stand beside the stage. */
  pieces?: number;
}
const wearsSkin = (champion: string, id: string) => [
  "equip",
  { champion, skin: id, stage: 1 },
];
const GALAXY = ["aura", "entrance", "frame", "victory"];
const wearsGalaxy = (...slots: string[]) =>
  slots.map((slot) => ["look", { slot, item: `galaxy-${slot}` }]);

const shopAt = async (page: Page, section: string) => {
  if (!(await page.locator(".fit-room:not([data-ui-leaving])").isVisible()))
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
  wears: [wearsSkin(champion, id)],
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
  wears: wearsGalaxy(...(kind === "set" ? GALAXY : [kind])),
  pieces: kind === "set" ? 4 : 0,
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
  wears: server && [
    ["pets", "choose", { species: id.split("-")[1], skin: id }],
  ],
  async ask(page) {
    await shopAt(page, "pets");
    await page.click(`[data-pet-species="${id.split("-")[1]}"]`);
    await page.click(`.pet-grid [data-pet-skin="${id}"]`);
    await page.click(`[data-pet-buy="${id}"]`);
  },
});

/** Press a card's cart button. */
const toCart = (page: Page, id: string) =>
  page.locator(`.fit-body [data-fit-cart-toggle="${id}"]`).first().click();

export const KINDS: BoughtKind[] = [
  skin("skin", "voltkit", "voltkit-hon-viet"),
  {
    name: "mythical",
    wears: [wearsSkin("lumoth", "lumoth-starweaver")],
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
    pieces: 5,
    wears: [
      wearsSkin("voltkit", "voltkit-hon-viet"),
      ...wearsGalaxy(...GALAXY),
    ],
    async ask(page) {
      await shopAt(page, "collections");
      await page.click('[data-fit-collection="galaxy"]');
      for (const slot of GALAXY) await toCart(page, `galaxy-${slot}`);
      await page.click('[data-ui-section="skins"]');
      await page.click('[data-fit-fighter="voltkit"]');
      await toCart(page, "voltkit-hon-viet");
      await page.click("[data-fit-cart]");
      await page.click("[data-fit-buy-all]");
    },
  },
  {
    name: "roster",
    pieces: 18,
    wears: BUNDLE_BY_ID["hon-viet-skins"].items.map((id) =>
      wearsSkin(CHAMPION_SKIN_BY_ID[id].champion, id),
    ),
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
    wears: [["den", "roof"]],
    async ask(page) {
      await page.click("#hub-den");
      await page.click('.den-tile[data-den="roof"]');
    },
  },
];

/** A page in the Lobby with coins to spend. */
export async function openRich(
  page: Page,
  kind: BoughtKind,
  look: { lang?: Locale; graphics?: "low" | "medium" | "high" } = {},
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
/** What was put on since the purchase, in order. */
export const worn = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    return [
      ...w.__shop.calls.filter(
        ([call, action]: string[]) =>
          call === "equip" ||
          call === "look" ||
          (call === "pets" && action === "choose"),
      ),
      ...(w.__denCalls ?? [])
        .filter((call: string) => call.startsWith("/api/account/den:"))
        .map((call: string) => ["den", call.split(":")[1]]),
    ];
  });
/** How many purchases reached the server. */
export const purchases = (page: Page) =>
  page.evaluate(
    () =>
      (window as any).__shop.calls.filter(([call]: string[]) => call === "buy")
        .length,
  );
