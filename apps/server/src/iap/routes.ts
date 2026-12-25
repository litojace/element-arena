import type { Express } from "express";
import type { AccountProvider } from "../accounts.js";
import { appleReceipts, type AppleReceipts } from "./apple-receipts.js";
import { isCoinPack } from "../../../../packages/shared/src/coin-packs.js";
import { installCoinRoutes } from "./coin-routes.js";
import { supabaseCoinStore, type CoinStore } from "./coin-store.js";
import {
  appleIapConfig,
  coinPacksEnabled,
  founderPackEnabled,
  googleIapConfig,
} from "./config.js";
import { installFounderRoutes } from "./founder-routes.js";
import { supabaseFounderStore, type FounderStore } from "./founder-store.js";
import { googleReceipts, type GoogleReceipts } from "./google-receipts.js";
import { watchVoidedPurchases } from "./google-voided.js";
import { installAppleNotifications } from "./notifications.js";
import { fromSettings, type IapLog } from "./route-kit.js";

/** Everything sold for real money: the stores' checks, from the Render
 * settings, and each product's routes. */
export interface IapOptions {
  /** Tests pass their own; null turns that part off. */
  store?: FounderStore | null;
  apple?: AppleReceipts | null;
  google?: GoogleReceipts | null;
  enabled?: () => boolean;
  coinStore?: CoinStore | null;
  coinPacksEnabled?: () => boolean;
}

export function installIapRoutes(
  app: Express,
  provider: AccountProvider,
  options: IapOptions,
  log: IapLog,
  watch: boolean,
) {
  const store =
    options.store === undefined ? supabaseFounderStore() : options.store;
  const coinStore =
    options.coinStore === undefined ? supabaseCoinStore() : options.coinStore;
  const apple =
    options.apple === undefined
      ? fromSettings("apple", log, () => {
          const cfg = appleIapConfig();
          return cfg && appleReceipts(cfg);
        })
      : options.apple;
  const google =
    options.google === undefined
      ? fromSettings("google", log, () => {
          const cfg = googleIapConfig();
          return cfg && googleReceipts(cfg);
        })
      : options.google;

  const founder = installFounderRoutes(
    app,
    provider,
    {
      store,
      apple,
      google,
      enabled: options.enabled ?? (() => founderPackEnabled()),
    },
    log,
  );
  const coins = installCoinRoutes(
    app,
    provider,
    {
      store: coinStore,
      apple,
      google,
      enabled: options.coinPacksEnabled ?? (() => coinPacksEnabled()),
      accountToken: store?.accountToken,
    },
    log,
  );
  installAppleNotifications(
    app,
    apple,
    store,
    (notice) =>
      isCoinPack(notice.purchase?.productId ?? "")
        ? coins.appleNotice(notice)
        : founder.appleNotice(notice),
    log,
  );

  const records = [store, coinStore].filter((s) => !!s);
  const voided =
    watch && google && records.length
      ? watchVoidedPurchases(google, records, log)
      : null;
  return { stop: () => voided?.stop() };
}
