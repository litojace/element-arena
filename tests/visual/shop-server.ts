import type { Page } from "@playwright/test";
import {
  PET_PLANS,
  PET_SKINS,
  petSkinPrice,
} from "../../packages/shared/src/pets";

/**
 * A small stand-in for the game server's Shop calls, on top of the harness's
 * fake API (harness/fake-api.ts): /api/economy, /api/raids, /api/shop/buy,
 * /api/shop/equip and /api/raids/equip. It records every call in
 * window.__shop.calls, and its answers are what the screen must show (the
 * server owns money). Set window.__shop.refuse to make the next purchase fail
 * with that reason, window.__shop.refuseWear the next equip or pet walk (or the one after
 * window.__shop.refuseWearAfter more; what
 * was bought stays bought; with window.__shop.refuseWearAll every one from
 * there on, until it is cleared), and window.__shop.delay to hold /api/economy until
 * window.__shop.release() is called.
 *
 * The Pets tab's calls too (/api/pets, /api/pets/try|rent|skin|choose,
 * docs/pets.md), on the same coins: `pets` sets the player's pets.
 */
export interface ShopServer {
  balance?: number;
  owned?: string[];
  /** Remove these champions' skins from the default harness equipment. */
  cleared?: string[];
  /** Skins worn over the default harness equipment, by champion. */
  looks?: Record<string, { skin: string; stage: number }>;
  /** When the new prices start (null: not set). Unset: they have started. */
  newPricesFrom?: string | null;
  /** Coins a purchase takes (the real server prices it; tests pick a number). */
  cost?: number;
  /** Raid progress: earned cosmetics and boss clears. */
  raids?: { cosmetics?: string[]; bosses?: Record<string, { clears: number }> };
  loadout?: Record<string, string | null>;
  /** The season the Journey shows, as "2026-10". */
  season?: string;
  unlimitedCoins?: boolean;
  mythicTesting?: boolean;
  /** Titles owned besides the harness's Cragbreaker (22222222-…1). */
  titles?: { id: string; name: string; color: string }[];
  /** Things not looked at yet (/api/new-items, docs/new-marks.md).
   * window.__shop.seenFails refuses the next POST /api/new-items/seen. */
  fresh?: string[];
  /** The player's pets (as /api/pets sends them, without coins or time). */
  pets?: {
    pets?: Record<
      string,
      { adopted: boolean; trialUsed: boolean; powerUntil: string | null }
    >;
    skins?: string[];
    active?: string | null;
    wearing?: Record<string, string>;
  };
}
/** Prices the fake charges, from the catalogue the database copies. */
const PET_PRICES = Object.fromEntries(
  PET_SKINS.map((s) => [s.id, petSkinPrice(s.id) ?? 0]),
);
const PLAN_PRICES = Object.fromEntries(
  PET_PLANS.map((p) => [p.id, { price: p.price, days: p.days }]),
);
/** An account that has adopted `skin`'s pet, wears that skin and takes it along. */
export const taking = (skin: string): ShopServer => {
  const species = skin.split("-")[1];
  return {
    pets: {
      pets: { [species]: { adopted: true, trialUsed: true, powerUntil: null } },
      skins: skin.endsWith("-classic") ? [] : [skin],
      active: species,
      wearing: skin.endsWith("-classic") ? {} : { [species]: skin },
    },
  };
};

export async function shopServer(page: Page, o: ShopServer = {}) {
  await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: `${await response.text()}
window.__shop = Object.assign({ balance: 2340, owned: [], cost: 500, looks: {}, cleared: [], loadout: {}, titles: [], fresh: [], seenFails: false, calls: [], refuse: null, refuseWear: null, refuseWearAfter: 0, refuseWearAll: false, delay: false }, ${JSON.stringify(o)});
{
  const p = window.__shop.pets ?? {};
  const none = { adopted: false, trialUsed: false, powerUntil: null };
  window.__shop.pets = {
    pets: { sproutling: none, quillpup: none, shellkin: none, ...(p.pets ?? {}) },
    skins: p.skins ?? [],
    active: p.active ?? null,
    wearing: p.wearing ?? {},
  };
}
const petPrices = ${JSON.stringify(PET_PRICES)};
const planPrices = ${JSON.stringify(PLAN_PRICES)};
const petState = () => ({ ...structuredClone(window.__shop.pets), now: new Date().toISOString(), balance: window.__shop.balance });
const petWake = (species, ms) => {
  const pets = window.__shop.pets;
  const cur = pets.pets[species];
  const from = Math.max(Date.now(), cur.powerUntil ? Date.parse(cur.powerUntil) : 0);
  pets.pets[species] = { ...cur, adopted: true, powerUntil: new Date(from + ms).toISOString() };
  if (!pets.active) pets.active = species;
};
const shopFetch = window.fetch.bind(window);
const shopEconomy = async () => {
  const s = window.__shop;
  const body = await (await shopFetch("/api/economy")).json();
  body.balance = s.balance;
  body.owned = [...new Set([...body.owned, ...s.owned])];
  Object.assign(body.looks, s.looks);
  for (const c of s.cleared) delete body.looks[c];
  if (s.season) body.journey.season.id = s.season;
  if (s.newPricesFrom !== undefined) body.newPricesFrom = s.newPricesFrom;
  if (s.unlimitedCoins) body.unlimitedCoins = true;
  if (s.mythicTesting) body.mythicTesting = true;
  return body;
};
const shopRaids = () => {
  const s = window.__shop, r = s.raids ?? {};
  return { v: 1, clears: 0, totalClears: 0, highestPeril: 0, bestSeconds: null, titles: [], stats: {}, unlocked: [], cosmetics: r.cosmetics ?? [], earned: r.cosmetics ?? [], bosses: r.bosses ?? {}, loadout: s.loadout };
};
window.fetch = async (input, init) => {
  const s = window.__shop;
  const path = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, location.href).pathname;
  const body = init?.body ? JSON.parse(init.body) : undefined;
  if (path === "/api/shop/buy") {
    s.calls.push(["buy", body.item, body.price]);
    if (s.refuse) { const error = s.refuse; s.refuse = null; return Response.json({ error }, { status: 400 }); }
    s.owned.push(body.item);
    if (!s.unlimitedCoins) s.balance -= s.cost;
    return Response.json({ economy: await shopEconomy() });
  }
  const wearing = ["/api/shop/equip", "/api/raids/equip", "/api/pets/choose"].includes(path);
  if (wearing && s.refuseWear && !(s.refuseWearAfter-- > 0)) { const error = s.refuseWear; if (!s.refuseWearAll) s.refuseWear = null; s.calls.push(["refused", path]); return Response.json({ error }, { status: 400 }); }
  if (path === "/api/shop/equip") {
    s.calls.push(["equip", body]);
    if (body.skin) { s.looks[body.champion] = { skin: body.skin, stage: body.stage ?? 1 }; s.cleared = s.cleared.filter((c) => c !== body.champion); }
    else { delete s.looks[body.champion]; s.cleared.push(body.champion); }
    return Response.json({ economy: await shopEconomy() });
  }
  if (path === "/api/raids/equip") {
    s.calls.push(["look", body]);
    s.loadout[body.slot] = body.item;
    return Response.json({ progress: shopRaids() });
  }
  if (path === "/api/raids") return Response.json(shopRaids());
  if (path === "/api/account" && s.titles.length) {
    const account = await (await shopFetch(input, init)).json();
    const more = s.titles.map((t) => ({ description: "", active: true, ...t }));
    return Response.json({ ...account, ownedTitles: [...account.ownedTitles, ...more] });
  }
  if (path === "/api/new-items") return Response.json(s.fresh);
  if (path === "/api/new-items/seen") {
    s.calls.push(["seen", body.items]);
    if (s.seenFails) { s.seenFails = false; return Response.json({ error: "Offline" }, { status: 503 }); }
    s.fresh = s.fresh.filter((id) => !body.items.includes(id));
    return Response.json(s.fresh);
  }
  if (path.startsWith("/api/pets")) {
    const pets = s.pets;
    const action = path.slice("/api/pets/".length);
    if (path !== "/api/pets") s.calls.push(["pets", action, body]);
    if (s.refuse && path !== "/api/pets") { const error = s.refuse; s.refuse = null; return Response.json({ error }, { status: 400 }); }
    const pay = (price) => {
      if (s.unlimitedCoins) return true;
      if (s.balance < price) return false;
      s.balance -= price;
      return true;
    };
    const no = (error) => Response.json({ error }, { status: 400 });
    if (action === "try") {
      if (pets.pets[body.species].trialUsed) return no("You've had this pet's free day");
      petWake(body.species, 86400000);
      pets.pets[body.species].trialUsed = true;
    } else if (action === "rent") {
      const plan = planPrices[body.plan];
      if (!pay(plan.price)) return no("Not enough coins");
      petWake(body.species, plan.days * 86400000);
    } else if (action === "skin") {
      if (!pay(petPrices[body.skin])) return no("Not enough coins");
      pets.skins.push(body.skin);
    } else if (action === "choose") {
      pets.active = body.species;
      if (body.species) {
        if (body.skin && !body.skin.endsWith("-classic")) pets.wearing[body.species] = body.skin;
        else delete pets.wearing[body.species];
      }
    }
    return Response.json(path === "/api/pets" ? petState() : { ok: true, pets: petState() });
  }
  if (path === "/api/economy") {
    const value = await shopEconomy();
    if (s.delay) { s.delay = false; await new Promise((resolve) => (s.release = resolve)); }
    return Response.json(value);
  }
  return shopFetch(input, init);
};`,
    });
  });
}

/** Expose the account UI and a fighter picker to the page (as other specs do). */
export async function exposeAccount(page: Page) {
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    const marker = 'window.dispatchEvent(new Event("arena:ready"));';
    if (!body.includes(marker))
      throw new Error("main.ts changed: no ready marker");
    await route.fulfill({
      response,
      body: body.replace(
        marker,
        "window.__account=accountsUI;window.__choose=(id)=>{setSelected(id);syncHomePresentation();};" +
          marker,
      ),
    });
  });
}
