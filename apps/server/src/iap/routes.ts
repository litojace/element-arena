import type { Express } from "express";
import type { AccountProvider } from "../accounts.js";
import { appleReceipts, type AppleReceipts } from "./apple-receipts.js";
import {
  appleIapConfig,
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
  installAppleNotifications(app, apple, store, founder.appleNotice, log);

  const voided =
    watch && google && store ? watchVoidedPurchases(google, store, log) : null;
  return { stop: () => voided?.stop() };
}
