import { afterEach, beforeEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";

// POST /api/shop/buy and the two price lists (docs/coin-packs.md): an app
// that names no price is a 1.x one and pays its own list; any other pays the
// price it names, or nothing. When the new prices start:
// shop-price-start.test.ts.
let server: ReturnType<typeof createArenaServer>,
  accounts: ReturnType<typeof fakeAccounts>,
  url: string,
  calls: [string, unknown][];
beforeEach(async () => {
  accounts = fakeAccounts();
  calls = [];
  accounts.provider.rpc = async (_token, name, args) => {
    calls.push([name, args]);
    return { balance: 5 };
  };
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
});
afterEach(async () => server.close());
const buy = (body: unknown) =>
  fetch(`${url}/api/shop/buy`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accounts.add(false).token}`,
    },
    body: JSON.stringify(body),
  });

it("sends an app without a price to the 1.x list", async () => {
  const res = await buy({ item: "candy-aura" });
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({
    ok: true,
    economy: { balance: 5, newPricesFrom: null },
  });
  expect(calls).toEqual([["arena_buy_item", { p_item: "candy-aura" }]]);
});

it("sends the price an app showed, zero included", async () => {
  await buy({ item: "candy-aura", price: 1000 });
  await buy({ item: "candy-aura", price: 0 });
  expect(calls).toEqual([
    [
      "arena_buy_item_at",
      { p_item: "candy-aura", p_price: 1000, p_new: false },
    ],
    ["arena_buy_item_at", { p_item: "candy-aura", p_price: 0, p_new: false }],
  ]);
});

it("refuses a price that isn't one, and never falls back to the 1.x list", async () => {
  for (const price of [null, "1000", -1, 10.5, 1e12])
    expect((await buy({ item: "candy-aura", price })).status).toBe(400);
  expect(calls).toEqual([]);
});
