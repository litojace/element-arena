import { describe, expect, it, vi } from "vitest";
import {
  CHAMPION_SKINS,
  LOOK_ITEMS,
  SHOP_BUNDLES,
} from "../../packages/shared/src/shop";
import {
  CART_MAX,
  putBack,
  putIn,
  readIds,
  takeOut,
} from "../../apps/client/src/screens/cart/cart-list";
import { createCart } from "../../apps/client/src/screens/cart/cart-store";
import {
  cartBill,
  cartLines,
  knownToCart,
  sellable,
} from "../../apps/client/src/screens/cart/cart-bill";
import {
  fitView,
  fittingRoomParts,
  purchase,
  type FitData,
  type FitView,
} from "../../apps/client/src/screens/fitting-room-view";
import {
  cartRoom,
  economy,
  memoryStorage,
  press,
  settled,
} from "../helpers/cart-room";

// The Shop's cart (owner, 1 Jan 2027; docs/shop-cart.md): a list the player
// fills, apart from trying on.
const candy = SHOP_BUNDLES.find((b) => b.id === "candy-set")!;
const data = (cart: string[], e = economy()): FitData => ({
  economy: e,
  progress: null,
  look: {},
  cart,
});
const shop = (extra: Partial<FitView> = {}) =>
  fitView("shop", "voltkit", extra);
const coinSkins = CHAMPION_SKINS.filter((s) => sellable(s.id, data([]))).map(
  (s) => s.id,
);

describe("the list", () => {
  it("is newest first, holds a thing once, and takes it out", () => {
    const ids = putIn(putIn(putIn([], "a"), "b"), "a");
    expect(ids).toEqual(["b", "a"]);
    expect(takeOut(ids, "b")).toEqual(["a"]);
    expect(takeOut(ids, "c")).toBe(ids);
  });
  it("Undo puts a thing back where it stood", () => {
    expect(putBack(takeOut(["a", "b", "c"], "b"), "b", 1)).toEqual([
      "a",
      "b",
      "c",
    ]);
    expect(putBack(["a"], "z", 9)).toEqual(["a", "z"]);
  });
  it("reads what was kept safely: known ids, once each, no more than it holds", () => {
    const known = (id: string) => id !== "retired";
    expect(readIds(["a", "retired", "a", 7, null, "b"], known)).toEqual([
      "a",
      "b",
    ]);
    for (const raw of [null, undefined, "a", 3, { a: 1 }])
      expect(readIds(raw, known)).toEqual([]);
    const many = Array.from({ length: 200 }, (_, i) => `i${i}`);
    expect(readIds(many, known)).toHaveLength(CART_MAX);
  });
});

describe("where it is kept", () => {
  const cart = (
    storage: Parameters<typeof createCart>[0]["storage"],
    a = "a",
  ) => createCart({ account: a, known: knownToCart, storage });
  it("stays on the device, one list an account, ids only", () => {
    const storage = memoryStorage();
    cart(storage).add("galaxy-aura");
    cart(storage).add("voltkit-snowcap");
    expect(cart(storage).ids()).toEqual(["voltkit-snowcap", "galaxy-aura"]);
    expect(cart(storage, "b").ids()).toEqual([]);
    expect(storage.kept).toEqual({
      "ea-shop-cart:a": '["voltkit-snowcap","galaxy-aura"]',
    });
  });
  it("works for the visit when the browser keeps nothing", () => {
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    for (const storage of [null, blocked]) {
      const c = cart(storage);
      expect(c.add("galaxy-aura")).toBe("added");
      expect(c.ids()).toEqual(["galaxy-aura"]);
      expect(c.remove("galaxy-aura")).toBe(0);
      expect(c.ids()).toEqual([]);
    }
  });
  it("an unreadable list is an empty cart", () => {
    expect(cart(memoryStorage({ "ea-shop-cart:a": "{oops" })).ids()).toEqual(
      [],
    );
  });
  it("says it is full, and keeps what it has", () => {
    const c = cart(null);
    for (const id of coinSkins.slice(0, CART_MAX))
      expect(c.add(id)).toBe("added");
    expect(c.add("galaxy-aura")).toBe("full");
    expect(c.ids()).toHaveLength(CART_MAX);
    expect(c.ids()).not.toContain("galaxy-aura");
  });
});

describe("trying on and the cart", () => {
  it("trying on thirty things leaves the cart empty", () => {
    const pieces = LOOK_ITEMS.map((i) => i.id);
    const d = data([]);
    for (const id of [...coinSkins.slice(0, 20), ...pieces.slice(0, 10)]) {
      const html = fittingRoomParts(
        shop({ selected: id, tryOn: { champion: id, aura: "galaxy-aura" } }),
        d,
      );
      expect(html.head, id).toMatch(/fit-cart-count"[^>]* hidden/);
      expect(cartLines(d)).toEqual([]);
    }
  });
  it("the cart button is on what coins can buy and isn't yours, and nowhere else", () => {
    const mythic = CHAMPION_SKINS.find((s) => s.rarity === "mythical")!;
    const d = data([]);
    expect(sellable("galaxy-aura", d)).toBe(true);
    expect(sellable("candy-set", d)).toBe(true);
    expect(sellable("pet-sproutling-honeybee", d)).toBe(true);
    expect(sellable(mythic.id, d)).toBe(false);
    expect(sellable("founder-frame", d)).toBe(false);
    expect(
      sellable("galaxy-aura", data([], economy({ owned: ["galaxy-aura"] }))),
    ).toBe(false);
    const body = fittingRoomParts(shop({ section: "skins" }), d).body;
    expect(body).toContain('data-fit-cart-toggle="voltkit-snowcap"');
    expect(body).not.toContain(
      `data-fit-cart-toggle="${CHAMPION_SKINS.find((s) => s.champion === "voltkit" && s.rarity === "mythical")!.id}"`,
    );
  });
  it("the Wardrobe has no cart", () => {
    const html = fittingRoomParts(
      fitView("wardrobe", "voltkit", {}),
      data(["galaxy-aura"]),
    );
    expect(html.head + html.body + html.foot).not.toContain("data-fit-cart");
  });
  it("shows how many things, never what they cost, outside the cart", () => {
    const html = fittingRoomParts(
      shop({ section: "skins" }),
      data(["galaxy-aura", "voltkit-snowcap"]),
    );
    expect(html.head).toMatch(/fit-cart-count"[^>]*>2</);
    expect(html.head).not.toContain("ui-price");
  });
});

describe("the bill", () => {
  it("prices each line live: today's deal beside its old price", () => {
    const d = data(["voltkit-snowcap", "galaxy-aura"]);
    const [deal, aura] = cartLines(d);
    expect(deal).toMatchObject({ state: "ready", price: 1360, was: 1700 });
    const bill = cartBill(d);
    expect(bill.total).toBe(1360 + aura.price!);
    expect(bill.short).toBe(Math.max(0, bill.total - 2000));
    // The deal is over: the same cart, the day's own price.
    const e = economy();
    const later = data(["voltkit-snowcap"], {
      ...e,
      picks: { ...e.picks, deal: "galaxy-aura" },
    });
    expect(cartLines(later)[0].price).toBe(1700);
  });
  it("drops what became yours; what isn't sold stays, out of the total", () => {
    const mythic = CHAMPION_SKINS.find((s) => s.rarity === "mythical")!;
    const d = data(
      ["galaxy-aura", mythic.id, "voltkit-snowcap"],
      economy({ owned: ["galaxy-aura"] }),
    );
    expect(cartLines(d).map((l) => [l.id, l.state])).toEqual([
      [mythic.id, "gone"],
      ["voltkit-snowcap", "ready"],
    ]);
    expect(cartBill(d).total).toBe(1360);
  });
  it("never pays for a set and its own piece", () => {
    const d = data([candy.items[0], "candy-set"]);
    expect(cartLines(d)[0]).toEqual({
      id: candy.items[0],
      state: "inSet",
      set: "candy-set",
    });
    expect(cartBill(d).buys.map((b) => b.id)).toEqual(["candy-set"]);
  });
  it("every missing piece of a set in the cart is bought as the set, for less", () => {
    const whole = purchase("candy-set", economy())!.price;
    const bill = cartBill(data([...candy.items]));
    expect(bill.buys).toEqual([{ id: "candy-set", price: whole }]);
    expect(bill.total).toBe(whole);
    const apart = bill.lines.reduce((sum, l) => sum + l.price!, 0);
    expect(bill.savings).toEqual([{ set: "candy-set", off: apart - whole }]);
    // One piece missing from the cart: piece by piece.
    const less = cartBill(data(candy.items.slice(1)));
    expect(less.savings).toEqual([]);
    expect(less.buys.map((b) => b.id)).toEqual(candy.items.slice(1));
  });
  it("too few coins: Buy all is off and says how many, one line can still be bought", () => {
    const d = data(["voltkit-snowcap", "galaxy-aura"], economy());
    const foot = fittingRoomParts(
      shop({ cart: true, cartPick: "voltkit-snowcap" }),
      d,
    ).foot;
    const short = (cartBill(d).total - 2000).toLocaleString("en-US");
    expect(foot).toMatch(/<button[^>]* disabled[^>]*data-fit-buy-all/);
    expect(foot).toContain(short);
    expect(foot).toMatch(
      /class="[^"]*is-primary[^"]*"[^>]*data-fit-buy="voltkit-snowcap"/,
    );
    expect(foot.match(/is-primary/g)).toHaveLength(1);
  });
});

describe("what the cart does", () => {
  const two = ["voltkit-snowcap", "galaxy-aura"];
  it("puts in and takes out without trying on", () => {
    const { control, store, room } = cartRoom([], { economy: economy() });
    control.tap(press({ fitCartToggle: "galaxy-aura" }));
    expect(store.ids()).toEqual(["galaxy-aura"]);
    control.tap(press({ fitCartToggle: "galaxy-aura" }));
    expect(store.ids()).toEqual([]);
    expect(room.tryOn).not.toHaveBeenCalled();
  });
  it("a row pressed is chosen and shown; the cart stays open and as it was", () => {
    const { control, store, room, view } = cartRoom(two, {
      economy: economy(),
    });
    control.tap(press({ fitCart: "" }));
    control.tap(press({ fitCartPick: "galaxy-aura" }));
    expect(room.tryOn).toHaveBeenCalledWith("galaxy-aura");
    expect(view).toMatchObject({ cart: true, cartPick: "galaxy-aura" });
    expect(store.ids()).toEqual(two);
  });
  it("Undo still works after a dialog was opened and canceled", async () => {
    const {
      control,
      store,
      view,
      data: d,
    } = cartRoom(
      two,
      { economy: economy({ balance: 99999 }) },
      { confirm: async () => false },
    );
    view.cart = true;
    control.tap(press({ fitUncart: "voltkit-snowcap" }));
    const row = fittingRoomParts(view, d()).body;
    const [, id, at] = row.match(
      /data-fit-cart-undo="([^"]+)" data-fit-cart-at="(\d+)"/,
    )!;
    control.tap(press({ fitBuyAll: "" }));
    await settled();
    control.tap(press({ fitCartUndo: id, fitCartAt: at }));
    expect(store.ids()).toEqual(two);
  });
  it("empties only after a danger question", async () => {
    const answers = [false, true];
    const confirm = vi.fn(async () => answers.shift()!);
    const { control, store } = cartRoom(
      two,
      { economy: economy() },
      { confirm },
    );
    control.tap(press({ fitCartClear: "" }));
    await settled();
    expect(store.ids()).toEqual(two);
    control.tap(press({ fitCartClear: "" }));
    await settled();
    expect(store.ids()).toEqual([]);
    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({ danger: true }),
    );
  });
  it("Buy all buys each once at the price shown, however often it is pressed", async () => {
    const buy = vi.fn(async () => undefined);
    const { control, store, room } = cartRoom(
      two,
      { economy: economy({ balance: 99999 }) },
      { buy },
    );
    for (let i = 0; i < 3; i++) control.tap(press({ fitBuyAll: "" }));
    await settled();
    expect(room.confirm).toHaveBeenCalledTimes(1);
    expect(buy.mock.calls.map((c) => (c as unknown[])[0])).toEqual(two);
    expect(store.ids()).toEqual([]);
    expect(room.bought).toHaveBeenCalledWith(two);
  });
  it("pressed again while it is buying, it buys nothing more", async () => {
    let answer = () => {};
    const buy = vi.fn(() => new Promise<void>((r) => (answer = r)));
    const { control } = cartRoom(
      ["galaxy-aura"],
      { economy: economy({ balance: 99999 }) },
      { buy },
    );
    control.tap(press({ fitBuyAll: "" }));
    await settled();
    control.tap(press({ fitBuyAll: "" }));
    await settled();
    answer();
    await settled();
    expect(buy).toHaveBeenCalledTimes(1);
  });
});
