/**
 * What is sold for real money, as the Shop's screen uses it
 * (screens/fitting-room.ts): the Founder pack, asked for when the Shop opens,
 * redrawn as its purchase moves on, with the taps on its buttons; and whether
 * coin packs are sold here (they have a window of their own: coin-panel.ts).
 */
import { loadCoinPacks, onCoinSale, type CoinDeps } from "./coin-purchase";
import {
  buyFounder,
  loadFounder,
  onFounderChange,
  restoreFounder,
  watchFounderPrice,
  type FounderDeps,
} from "./founder-purchase";

/** Who the purchases are for; none in tests without a store. */
export interface StoreHooks {
  founder?: FounderDeps;
  coinPacks?: CoinDeps;
  /** A guest saves their account, and comes back to the Founder pack. */
  saveAccount?(): void;
}

export function openShopStore(hooks: StoreHooks, redraw: () => void) {
  const { founder, coinPacks } = hooks;
  // The state is asked for again each time the Shop opens, and the Founder
  // pack's price while it is open and the store hasn't given one.
  const stops = [
    onFounderChange(redraw),
    onCoinSale(redraw),
    founder && watchFounderPrice(),
  ];
  if (founder) void loadFounder(founder);
  if (coinPacks) void loadCoinPacks(coinPacks);
  return {
    /** Do what a tapped button asks; false when it isn't one of these. */
    tap(d: DOMStringMap): boolean {
      if (d.founderBuy !== undefined && founder) void buyFounder(founder);
      else if (d.founderRestore !== undefined && founder)
        void restoreFounder(founder);
      else if (d.saveAccount !== undefined) hooks.saveAccount?.();
      else return false;
      return true;
    },
    stop: () => stops.forEach((stop) => stop?.()),
  };
}
