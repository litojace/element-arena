/**
 * What the Shop sells for real money (the Founder pack, the coin packs), as
 * the Shop's screen uses it (screens/fitting-room.ts): asked for when it
 * opens, redrawn as a purchase moves on, and the taps on its buttons.
 */
import {
  buyCoins,
  loadCoinPacks,
  onCoinPacksChange,
  type CoinDeps,
} from "./coin-purchase";
import {
  buyFounder,
  loadFounder,
  onFounderChange,
  restoreFounder,
  watchFounderPrice,
  type FounderDeps,
} from "./founder-purchase";
import type { StoreSection } from "./save-account";

/** Who the purchases are for; none in tests without a store. */
export interface StoreHooks {
  founder?: FounderDeps;
  coinPacks?: CoinDeps;
  /** A guest saves their account, and comes back to the tab they were on. */
  saveAccount?(from: StoreSection): void;
}

export function openShopStore(hooks: StoreHooks, redraw: () => void) {
  const { founder, coinPacks } = hooks;
  // The state is asked for again each time the Shop opens, and the Founder
  // pack's price while it is open and the store hasn't given one.
  const stops = [
    onFounderChange(redraw),
    onCoinPacksChange(redraw),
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
      else if (d.coinsBuy && coinPacks) void buyCoins(coinPacks, d.coinsBuy);
      else if (d.saveAccount)
        hooks.saveAccount?.(d.saveAccount as StoreSection);
      else return false;
      return true;
    },
    stop: () => stops.forEach((stop) => stop?.()),
  };
}
