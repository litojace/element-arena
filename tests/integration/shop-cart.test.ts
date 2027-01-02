import { afterEach, beforeEach, expect, it } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import { cartRoom, economy, press, settled } from "../helpers/cart-room";

// The cart's Buy all against the game server's own /api/shop/buy
// (docs/shop-cart.md): the database refuses one line midway.
let server: ReturnType<typeof createArenaServer>, url: string, token: string;
let asked: unknown[], refuse: string;
beforeEach(async () => {
  const accounts = fakeAccounts();
  asked = [];
  accounts.provider.rpc = async (_token, _name, args) => {
    const { p_item, p_price } = args as { p_item: string; p_price: number };
    asked.push([p_item, p_price]);
    if (p_item === refuse) throw new Error("Price changed");
    return { balance: 5 };
  };
  server = createArenaServer({ accounts: accounts.provider, autoTick: false });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No address");
  url = `http://127.0.0.1:${address.port}`;
  token = accounts.add(false).token;
});
afterEach(async () => server.close());

const buy = async (item: string, price: number) => {
  const res = await fetch(`${url}/api/shop/buy`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ item, price }),
  });
  if (!res.ok) throw new Error(`refused (${res.status})`);
};
const cart = ["voltkit-snowcap", "galaxy-aura", "candy-frame"];

it("one refused midway: what was bought leaves the cart, the rest stays, and it says both", async () => {
  refuse = "galaxy-aura";
  const shop = cartRoom(
    cart,
    { economy: economy({ balance: 99999 }) },
    { buy },
  );
  shop.control.tap(press({ fitBuyAll: "" }));
  await expect.poll(() => shop.said).toHaveLength(1);
  // In the cart's order, at the prices shown; nothing after the refusal.
  expect(asked.map((a) => (a as unknown[])[0])).toEqual([
    "voltkit-snowcap",
    "galaxy-aura",
  ]);
  expect((asked[0] as unknown[])[1]).toBe(1360);
  expect(shop.store.ids()).toEqual(["galaxy-aura", "candy-frame"]);
  expect(shop.data().economy!.owned).toEqual(["voltkit-snowcap"]);
  expect(shop.said[0]).toMatch(
    /is yours\. .* wasn't bought, .*stays in your cart/,
  );
  expect(shop.room.bought).not.toHaveBeenCalled();
});

it("all answered: the cart is empty and each was asked for once", async () => {
  refuse = "";
  const shop = cartRoom(
    cart,
    { economy: economy({ balance: 99999 }) },
    { buy },
  );
  shop.control.tap(press({ fitBuyAll: "" }));
  shop.control.tap(press({ fitBuyAll: "" }));
  await expect.poll(() => shop.store.ids()).toEqual([]);
  await settled();
  expect(asked).toHaveLength(3);
  expect(shop.said).toEqual([]);
});

it("asked again after a refusal, it never pays twice for what was bought", async () => {
  refuse = "galaxy-aura";
  const shop = cartRoom(
    cart,
    { economy: economy({ balance: 99999 }) },
    { buy },
  );
  shop.control.tap(press({ fitBuyAll: "" }));
  await expect.poll(() => shop.said).toHaveLength(1);
  refuse = "";
  asked.length = 0;
  shop.control.tap(press({ fitBuyAll: "" }));
  await expect.poll(() => shop.store.ids()).toEqual([]);
  expect(asked.map((a) => (a as unknown[])[0])).toEqual([
    "galaxy-aura",
    "candy-frame",
  ]);
});

it("a price that changes while the question is open: the price shown is the one asked for", async () => {
  // Today's deal, 1,360 in the question; the day turns before the yes.
  refuse = "voltkit-snowcap";
  const state = { economy: economy({ balance: 99999 }) };
  const shop = cartRoom(["voltkit-snowcap"], state, {
    buy,
    confirm: async () => {
      state.economy = {
        ...state.economy,
        picks: { ...state.economy.picks, deal: "galaxy-aura" },
      };
      return true;
    },
  });
  shop.control.tap(press({ fitBuyAll: "" }));
  await expect.poll(() => shop.said).toHaveLength(1);
  // The server refuses a price that isn't today's; nothing was bought at
  // 1,700, which the player had not seen, and the thing is still there.
  expect(asked.map((a) => (a as unknown[])[1])).toEqual([1360]);
  expect(shop.store.ids()).toEqual(["voltkit-snowcap"]);
});
