/**
 * What the cart's lines are and what they cost, read live every time it is
 * shown (docs/shop-cart.md, "Prices"): today's deal, a price change and a
 * piece bought elsewhere count at once. The server prices every purchase
 * again and refuses one that isn't the price shown.
 */
import {
  PET_SKIN_BY_ID,
  petSkinPrice,
} from "../../../../../packages/shared/src/pets";
import {
  ALL_BUNDLES,
  BUNDLE_BY_ID,
} from "../../../../../packages/shared/src/shop";
import { bundleName, petSkinName } from "../../cosmetic-names";
import { fitItem, knownItem, owns, purchase, type FitData } from "../fit-model";
import { ownsPetSkin } from "../pets-view";

export const isPetSkin = (id: string) => !!PET_SKIN_BY_ID[id];

/** Anything this build can name and picture: an item, a set, a pet skin. */
export const knownToCart = (id: string) =>
  knownItem(id) || !!BUNDLE_BY_ID[id] || isPetSkin(id);

export const cartName = (id: string) =>
  fitItem(id)?.name ??
  (BUNDLE_BY_ID[id] ? bundleName(BUNDLE_BY_ID[id]) : undefined) ??
  (PET_SKIN_BY_ID[id] ? petSkinName(PET_SKIN_BY_ID[id]) : id);

/** Is it the player's already (every piece of it, for a set)? */
export function isYours(id: string, d: FitData) {
  if (isPetSkin(id)) return ownsPetSkin(id, d);
  const set = BUNDLE_BY_ID[id];
  return set ? set.items.every((i) => owns(i, d)) : owns(id, d);
}

/** Its price in coins now; null: not sold for coins (Void Shards, a reward,
 *  the free Classic pet look, one no longer sold). */
export function coinPrice(id: string, d: FitData) {
  if (isPetSkin(id)) {
    const cost = petSkinPrice(id);
    return cost ? { price: cost, was: undefined } : null;
  }
  const e = d.economy;
  if (!e || !(knownItem(id) || BUNDLE_BY_ID[id])) return null;
  const p = purchase(id, e);
  return p && !p.shards && !p.locked ? { price: p.price, was: p.was } : null;
}

/** Does it get a cart button: for sale for coins now, and not yours? */
export const sellable = (id: string, d: FitData) =>
  !!d.economy && !isYours(id, d) && coinPrice(id, d) !== null;

export interface CartLine {
  id: string;
  /** ready: can be bought. inSet: a set in the cart holds it, so it isn't
   *  paid for twice. gone: not sold any more; it stays until taken out. */
  state: "ready" | "inSet" | "gone";
  price?: number;
  /** Before today's or the set's discount. */
  was?: number;
  /** inSet: the set that holds it. */
  set?: string;
}
/** Every piece missing from a set is in the cart: bought as the set, for less. */
export interface CartSaving {
  set: string;
  /** Coins less than its pieces one by one. */
  off: number;
}

export function cartLines(d: FitData): CartLine[] {
  const ids = (d.cart ?? []).filter((id) => !isYours(id, d));
  const sets = ids.filter((id) => BUNDLE_BY_ID[id] && coinPrice(id, d));
  return ids.map((id) => {
    const set = sets.find((s) => BUNDLE_BY_ID[s].items.includes(id));
    if (set) return { id, state: "inSet", set };
    const p = coinPrice(id, d);
    return p ? { id, state: "ready", ...p } : { id, state: "gone" };
  });
}

/** The cart's bill: its lines, what Buy all buys and for how much. */
export function cartBill(d: FitData) {
  const lines = cartLines(d);
  const ready = lines.filter((l) => l.state === "ready");
  let buys = ready.map((l) => ({ id: l.id, price: l.price! }));
  const savings: CartSaving[] = [];
  for (const set of ALL_BUNDLES) {
    const left = set.items.filter((i) => !owns(i, d));
    if (left.length < 2) continue;
    const pieces = buys.filter((b) => left.includes(b.id));
    const whole = coinPrice(set.id, d)?.price;
    if (whole === undefined || pieces.length < left.length) continue;
    const off = pieces.reduce((sum, b) => sum + b.price, 0) - whole;
    if (off <= 0) continue;
    const at = buys.indexOf(pieces[0]);
    buys = buys.filter((b) => !pieces.includes(b));
    buys.splice(at, 0, { id: set.id, price: whole });
    savings.push({ set: set.id, off });
  }
  const total = buys.reduce((sum, b) => sum + b.price, 0);
  const was = ready.reduce((sum, l) => sum + (l.was ?? l.price!), 0);
  const unlimited = !!d.economy?.unlimitedCoins;
  const balance = d.economy?.balance ?? 0;
  return {
    lines,
    savings,
    /** In the cart's order; a set bought whole stands for its pieces. */
    buys,
    total,
    /** The total before discounts, when there is one. */
    was: was > total ? was : undefined,
    balance,
    unlimited,
    after: unlimited ? balance : balance - total,
    /** Coins still needed for all of it (0 when you can pay). */
    short: unlimited ? 0 : Math.max(0, total - balance),
  };
}
