/**
 * Where the cart is kept (docs/shop-cart.md, "Kept on this device"): on this
 * device, one list an account, a guest's too (saving a guest account keeps
 * its id, so the cart stays). Ids only, never a price. This is the one place
 * that reads and writes it, so it can move to the account later.
 */
import {
  CART_MAX,
  putBack,
  putIn,
  readIds,
  takeOut,
  type Ids,
} from "./cart-list";

export interface CartStore {
  /** What is in the cart, newest first. */
  ids(): Ids;
  /** Put in on top. "full": the cart holds CART_MAX already. */
  add(id: string): "added" | "full";
  /** Take out; where it stood, for restore (-1: it wasn't in). */
  remove(id: string): number;
  /** Undo a remove: back where it stood. */
  restore(id: string, at: number): void;
  /** Keep only these (what became the player's leaves). */
  keep(wanted: (id: string) => boolean): void;
  clear(): void;
}

const storageKey = (account: string) => `ea-shop-cart:${account}`;

export function createCart(options: {
  account: string;
  /** Does this build know the item? */
  known: (id: string) => boolean;
  /** localStorage; null: nowhere, the cart lasts as long as the page. */
  storage: Pick<Storage, "getItem" | "setItem"> | null;
}): CartStore {
  const { account, known, storage } = options;
  const key = storageKey(account);
  let list: Ids = [];

  /** The kept list: another tab may have changed it since. */
  function read(): Ids {
    try {
      const raw = storage?.getItem(key);
      if (raw) list = readIds(JSON.parse(raw), known);
    } catch {
      /* Blocked or unreadable: the list in hand counts. */
    }
    return list;
  }
  function write(next: Ids) {
    if (next === list) return;
    list = next;
    try {
      storage?.setItem(key, JSON.stringify(next));
    } catch {
      /* Blocked or full: the cart lasts for this visit. */
    }
  }

  return {
    ids: read,
    add(id) {
      const now = read();
      if (!now.includes(id) && now.length >= CART_MAX) return "full";
      write(putIn(now, id));
      return "added";
    },
    remove(id) {
      const now = read();
      write(takeOut(now, id));
      return now.indexOf(id);
    },
    restore: (id, at) => write(putBack(read(), id, at)),
    keep(wanted) {
      const now = read();
      if (!now.every(wanted)) write(now.filter(wanted));
    },
    clear: () => write([]),
  };
}

/** This device's storage, or null where the browser blocks it. */
export function deviceStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
