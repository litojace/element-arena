/**
 * The phone's store, through @capgo/native-purchases (docs/iap-research.md
 * §1): StoreKit 2 on iPhone. Only the iPhone app has it (storeSellsHere):
 * the browser, the PWA and, until Google Play Billing is set up with the
 * owner, the Android app sell nothing (docs/android-app.md, "Purchases").
 * The Play Billing paths below stay for that day. Transactions are never finished by
 * the plugin itself (capacitor.config.ts, autoFinishTransactions: false):
 * the game finishes one only after the server has granted it.
 *
 * The visual harness stands in for the plugin (window.__storeFake), so the
 * Shop's Founder card and coin packs can be seen without a phone.
 */
import { Capacitor } from "@capacitor/core";
import { isCoinPack } from "../../../../packages/shared/src/coin-packs";
import { FOUNDER_PACK } from "../../../../packages/shared/src/founder-pack";
import { storeSellsHere } from "../native-app/app-platform";

/** What the server needs to check one purchase. */
export type StoreReceipt = { productId: string; transactionId: string } & (
  { store: "apple"; jws: string } | { store: "google"; purchaseToken: string }
);

/** The outcome of tapping Buy. */
export type BuyResult =
  | { kind: "bought"; receipt: StoreReceipt }
  | { kind: "pending" }
  | { kind: "cancelled" };

export interface StorePlugin {
  /**
   * The store's own localized prices ("$9.99", "9,99 €") by product id. A
   * product it doesn't sell (not approved yet) is left out.
   */
  prices(productIds: readonly string[]): Promise<Record<string, string>>;
  buy(productId: string, accountToken: string): Promise<BuyResult>;
  /** What the store says this store account owns: never a coin pack, which
   * is used up once it is finished. */
  restore(): Promise<StoreReceipt[]>;
  /** Purchases bought but not yet finished (the app closed, no network). */
  unfinished(): Promise<StoreReceipt[]>;
  /** Tell the store the server has dealt with the purchase. */
  finish(receipt: StoreReceipt): Promise<void>;
  /** A purchase that completes later (Ask to Buy approved). */
  onUpdate(listener: (receipt: StoreReceipt) => void): void;
}

declare global {
  interface Window {
    /** The visual harness's store (tests/visual/store-fake.ts). */
    __storeFake?: StorePlugin;
  }
}

/** The fields of the plugin's Transaction the game reads. */
interface PluginTransaction {
  transactionId: string;
  productIdentifier: string;
  jwsRepresentation?: string;
  purchaseToken?: string;
  purchaseState?: string;
}

function receiptOf(
  platform: string,
  tx: PluginTransaction,
): StoreReceipt | null {
  const productId = tx.productIdentifier;
  if (productId !== FOUNDER_PACK.productId && !isCoinPack(productId))
    return null;
  if (platform === "ios" && tx.jwsRepresentation)
    return {
      store: "apple",
      productId,
      transactionId: tx.transactionId,
      jws: tx.jwsRepresentation,
    };
  // Android: "1" is purchased; pending purchases wait.
  if (platform === "android" && tx.purchaseToken && tx.purchaseState !== "2")
    return {
      store: "google",
      productId,
      transactionId: tx.purchaseToken,
      purchaseToken: tx.purchaseToken,
    };
  return null;
}

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error);
/** Ask to Buy, or a payment that has yet to clear: the plugin rejects on
 * iPhone ("Transaction pending"), and the purchase comes later (onUpdate). */
const waiting = (error: unknown) => /pending/i.test(messageOf(error));
/** Cancelling Apple's or Google's sheet is not an error worth a message. */
const cancelled = (error: unknown) => /cancel/i.test(messageOf(error));

let plugin: Promise<StorePlugin | null> | undefined;
/** The store, or null where nothing can be bought. */
export function storePlugin(): Promise<StorePlugin | null> {
  if (window.__storeFake) return Promise.resolve(window.__storeFake);
  if (!Capacitor.isNativePlatform() || !storeSellsHere(Capacitor.getPlatform()))
    return Promise.resolve(null);
  return (plugin ??= import("@capgo/native-purchases")
    .then(({ NativePurchases, PURCHASE_TYPE }): StorePlugin => {
      const platform = Capacitor.getPlatform();
      const productType = PURCHASE_TYPE.INAPP;
      const ours = (txs: PluginTransaction[]) =>
        txs
          .map((tx) => receiptOf(platform, tx))
          .filter((r): r is StoreReceipt => !!r);
      return {
        async prices(productIds) {
          const { products } = await NativePurchases.getProducts({
            productIdentifiers: [...productIds],
            productType,
          });
          return Object.fromEntries(
            products
              .filter((p) => p.priceString)
              .map((p) => [p.identifier, p.priceString]),
          );
        },
        async buy(productIdentifier, appAccountToken) {
          try {
            const tx = await NativePurchases.purchaseProduct({
              productIdentifier,
              productType,
              appAccountToken,
              quantity: 1,
              autoAcknowledgePurchases: false,
            });
            const receipt = receiptOf(platform, tx);
            return receipt ? { kind: "bought", receipt } : { kind: "pending" };
          } catch (error) {
            if (cancelled(error)) return { kind: "cancelled" };
            if (waiting(error)) return { kind: "pending" };
            throw error;
          }
        },
        async restore() {
          await NativePurchases.restorePurchases();
          const { purchases } = await NativePurchases.getPurchases({
            productType,
          });
          return ours(purchases);
        },
        async unfinished() {
          const { transactions } =
            await NativePurchases.getUnfinishedTransactions();
          return ours(transactions);
        },
        async finish(receipt) {
          // The server consumed a coin pack at Google Play after the credit.
          if (receipt.store === "google" && isCoinPack(receipt.productId))
            return;
          await NativePurchases.finishTransaction({
            transactionId: receipt.transactionId,
          });
        },
        onUpdate(listener) {
          void NativePurchases.addListener("transactionUpdated", (tx) => {
            const receipt = receiptOf(platform, tx);
            if (receipt) listener(receipt);
          });
        },
      };
    })
    .catch((error: unknown) => {
      console.warn("[iap] the store plugin is not in this build:", error);
      return null;
    }));
}
