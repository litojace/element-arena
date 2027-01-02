/**
 * The cart as a list of ids, newest first (docs/shop-cart.md): skins, look
 * pieces, sets and pet skins. Plain rules, no storage and no prices: what a
 * line costs is read when it is shown (cart-bill.ts).
 */

/** More than anyone plans for, few enough to draw at once. */
export const CART_MAX = 60;

export type Ids = readonly string[];

/** The list with `id` on top; the same list when it is in already or full. */
export const putIn = (ids: Ids, id: string): Ids =>
  ids.includes(id) || ids.length >= CART_MAX ? ids : [id, ...ids];

export const takeOut = (ids: Ids, id: string): Ids =>
  ids.includes(id) ? ids.filter((other) => other !== id) : ids;

/** Undo: back where it stood. */
export function putBack(ids: Ids, id: string, at: number): Ids {
  if (ids.includes(id) || ids.length >= CART_MAX) return ids;
  return [...ids.slice(0, at), id, ...ids.slice(at)];
}

/**
 * What was kept on the device, as a cart: whatever it holds (an older
 * build's list, something else's words), only ids this build knows come
 * out, each once, at most CART_MAX of them.
 */
export function readIds(raw: unknown, known: (id: string) => boolean): Ids {
  if (!Array.isArray(raw)) return [];
  const ids = raw.filter((id): id is string => typeof id === "string");
  return [...new Set(ids)].filter(known).slice(0, CART_MAX);
}
