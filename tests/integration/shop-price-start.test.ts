import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { rpcError } from "../../apps/server/src/accounts";
import { createArenaServer } from "../../apps/server/src/server";
import {
  CHAMPION_SKINS,
  shopPrice,
  type ChampionSkin,
  type Economy,
} from "../../packages/shared/src/shop";
import { shopPricesAt } from "../../packages/shared/src/shop-prices";
import { fakeAccounts } from "../helpers/accounts";
import { openShopDb, type ShopDb } from "../helpers/shop-db";

// The new prices start at a moment the server knows (docs/coin-packs.md, "The
// day the new prices start"): the real routes over the real database, before,
// at and after it, for version 2.0 and for an app 1.x.
const START = "2027-01-15T10:00:00-08:00";
const AT = Date.parse(START);
const COINS = 100_000;

let shop: ShopDb,
  server: ReturnType<typeof createArenaServer>,
  url: string,
  token: string,
  me: string,
  skin: ChampionSkin;

beforeAll(async () => {
  // The first player fakeAccounts hands out.
  me = "00000000-0000-4000-8000-000000000001";
  shop = await openShopDb({ [me]: "ana" });
  const deal = await shop.dealToday();
  skin = CHAMPION_SKINS.find((s) => s.rarity === "legendary" && s.id !== deal)!;
}, 120_000);
afterAll(async () => shop.db.close());

beforeEach(async () => {
  await shop.reset(me, COINS);
  const accounts = fakeAccounts();
  token = accounts.add(false).token;
  accounts.provider.rpc = async (_token, name, args) => {
    await shop.as(me);
    const names = Object.keys(args);
    const sql = `select public.${name}(${names.map((n, i) => `${n} => $${i + 1}`).join()}) r`;
    const { rows } = await shop.db
      .query<{ r: unknown }>(sql, Object.values(args))
      .catch((error) => {
        // As the real provider says it (accounts.ts).
        throw rpcError(name, error);
      });
    return rows[0].r;
  };
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
  vi.stubEnv("SHOP_PRICES_FROM", START);
});
afterEach(async () => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  await server.close();
});

/** The server's clock, and nothing else, stands at this moment. */
const clockAt = (now: number) => vi.useFakeTimers({ now, toFake: ["Date"] });
const call = async (path: string, body?: unknown) => {
  const res = await fetch(url + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};
const economy = async () => (await call("/api/economy")).body as Economy;
/** What version 2.0 shows for the skin, from the server's own answer. */
const shown = async () => {
  const e = await economy();
  const list = shopPricesAt(e.newPricesFrom, Date.now());
  return shopPrice(skin.id, e.owned, e.picks.deal, list)!;
};
const spent = async () => COINS - (await shop.balance(me));

describe("version 2.0 pays exactly what it shows", () => {
  it.each([
    ["a millisecond before", AT - 1, 5500],
    ["at the start", AT, 6000],
    ["a month after", AT + 30 * 86_400_000, 6000],
  ])("%s", async (_when, now, price) => {
    clockAt(now);
    expect(await shown()).toBe(price);
    const bought = await call("/api/shop/buy", { item: skin.id, price });
    expect(bought.status).toBe(200);
    expect(bought.body.economy.newPricesFrom).toBe("2027-01-15T18:00:00.000Z");
    expect(await spent()).toBe(price);
  });

  it.each([undefined, "", "off", "2027-01-15", "tomorrow"])(
    "keeps the old prices while the setting is %j",
    async (setting) => {
      vi.stubEnv("SHOP_PRICES_FROM", setting);
      clockAt(AT + 1);
      expect(await shown()).toBe(5500);
      await call("/api/shop/buy", { item: skin.id, price: 5500 });
      expect(await spent()).toBe(5500);
    },
  );

  it("starts at once when the setting is on", async () => {
    vi.stubEnv("SHOP_PRICES_FROM", "on");
    clockAt(AT - 86_400_000);
    expect(await shown()).toBe(6000);
  });
});

describe("a Shop left open over the start", () => {
  it("is refused at the old price, pays nothing, then buys at the new one", async () => {
    clockAt(AT - 1000);
    const price = await shown();
    clockAt(AT);
    const refused = await call("/api/shop/buy", { item: skin.id, price });
    expect(refused.status).toBe(400);
    expect(refused.body.error).toMatch(/That price has changed/);
    expect(await spent()).toBe(0);
    expect(await shown()).toBe(6000);
    await call("/api/shop/buy", { item: skin.id, price: 6000 });
    expect(await spent()).toBe(6000);
  });

  it("is refused at the new price when the start was moved later", async () => {
    clockAt(AT);
    const price = await shown();
    vi.stubEnv("SHOP_PRICES_FROM", "2027-02-01T10:00:00-08:00");
    const refused = await call("/api/shop/buy", { item: skin.id, price });
    expect(refused.status).toBe(400);
    expect(await spent()).toBe(0);
    expect(await shown()).toBe(5500);
  });
});

it.each([
  ["before", AT - 1],
  ["after", AT + 1],
])("an app 1.x pays the 1.x price %s the start", async (_when, now) => {
  clockAt(now);
  expect((await call("/api/shop/buy", { item: skin.id })).status).toBe(200);
  expect(await spent()).toBe(5500);
});

it("every answer with the shop's state says when the new prices start", async () => {
  const from = "2027-01-15T18:00:00.000Z";
  expect((await economy()).newPricesFrom).toBe(from);
  await call("/api/shop/buy", { item: skin.id, price: await shown() });
  const worn = await call("/api/shop/equip", {
    champion: skin.champion,
    skin: skin.id,
  });
  expect(worn.body.economy.newPricesFrom).toBe(from);
  const rerolled = await call("/api/missions/reroll", { slot: 0 });
  expect(rerolled.body.economy.newPricesFrom).toBe(from);
});
