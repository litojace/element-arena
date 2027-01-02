import { vi } from "vitest";
import {
  createCartControl,
  type CartRoom,
} from "../../apps/client/src/screens/cart/cart-control";
import { knownToCart } from "../../apps/client/src/screens/cart/cart-bill";
import { createCart } from "../../apps/client/src/screens/cart/cart-store";
import {
  fitView,
  type FitData,
  type FitView,
} from "../../apps/client/src/screens/fitting-room-view";
import type { Economy } from "../../packages/shared/src/shop";

/** What the Shop knows of a player with `balance` coins. */
export const economy = (extra: Partial<Economy> = {}): Economy => ({
  balance: 2000,
  newPricesFrom: "2026-01-01T00:00:00.000Z",
  owned: [],
  picks: { day: "2026-10-17", items: [], deal: "voltkit-snowcap" },
  trialWins: {},
  shards: {},
  awakening: {},
  looks: {},
  missions: [],
  rerolled: false,
  streak: 0,
  today: { raidClears: 0, pvpMatches: 0 },
  ...extra,
});

/** A device's storage that can be looked into. */
export const memoryStorage = (kept: Record<string, string> = {}) => ({
  kept,
  getItem: (key: string) => kept[key] ?? null,
  setItem: (key: string, value: string) => void (kept[key] = value),
});

/** A control's press: its data attributes, as the screen's buttons hold them. */
export const press = (dataset: Record<string, string>) =>
  ({ dataset }) as unknown as HTMLElement;

/**
 * The Shop round the cart, without a page: what it owns and has is `state`,
 * a purchase that answers puts the thing there, as the server's answer does.
 */
export function cartRoom(
  ids: string[],
  state: { economy: Economy; petSkins?: string[] },
  hooks: Partial<Pick<CartRoom, "buy" | "buyPetSkin" | "confirm">> = {},
) {
  const view: FitView = fitView("shop", "voltkit", {});
  const store = createCart({
    account: "a",
    known: knownToCart,
    storage: memoryStorage({ "ea-shop-cart:a": JSON.stringify(ids) }),
  });
  const data = (): FitData => ({
    economy: state.economy,
    progress: null,
    look: {},
    cart: store.ids(),
  });
  const said: string[] = [];
  let busy = false;
  const room: CartRoom = {
    view,
    store,
    data,
    render: vi.fn(() => control.sync()),
    root: () => ({ querySelector: () => null }) as unknown as HTMLElement,
    closed: () => false,
    tryOn: vi.fn(),
    play: vi.fn(),
    confirm: hooks.confirm ?? vi.fn(async () => true),
    // As the screen's own (fitting-room.ts work): one at a time.
    work: async (_button, job) => {
      if (busy) return;
      busy = true;
      try {
        await job();
      } catch (error) {
        said.push((error as Error).message);
      } finally {
        busy = false;
        room.render();
      }
    },
    buy: async (id, price) => {
      await hooks.buy?.(id, price);
      state.economy = {
        ...state.economy,
        balance: state.economy.balance - price,
        owned: [...state.economy.owned, id],
      };
    },
    buyPetSkin: async (id) => hooks.buyPetSkin?.(id),
    bought: vi.fn(),
    notify: vi.fn(),
    testingNote: () => "",
  };
  const control = createCartControl(room);
  return { room, control, view, store, data, said };
}
/** Everything a press started has answered. */
export const settled = async () => {
  for (let i = 0; i < 50; i++) await new Promise((r) => setTimeout(r, 0));
};
