/**
 * From a price too high to pay to the Shop's Coins tab, and back to the very
 * item, its place in the list included (docs/coin-packs.md, "The screen").
 */
import type { FitView } from "./fitting-room-view";

/** Where the player was, to put back as it was. */
export type CoinsFrom = Pick<
  FitView,
  | "mode"
  | "section"
  | "cart"
  | "cartPick"
  | "selected"
  | "petSpecies"
  | "petSkin"
> & { scroll: number };

export function visitCoins(view: FitView, scroll: number) {
  const { mode, section, cart, cartPick, selected, petSpecies, petSkin } = view;
  view.coinsFrom = {
    mode,
    section,
    cart,
    cartPick,
    selected,
    petSpecies,
    petSkin,
    scroll,
  };
  view.mode = "shop";
  view.section = "coins";
  view.cart = false;
}

/** Back to the item; returns how far its list was scrolled. */
export function leaveCoins(view: FitView): number {
  if (!view.coinsFrom) return 0;
  const { scroll, ...place } = view.coinsFrom;
  Object.assign(view, place, { coinsFrom: undefined });
  return scroll;
}
