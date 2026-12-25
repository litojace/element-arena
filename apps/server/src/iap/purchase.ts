import type { IapStore } from "../../../../packages/shared/src/founder-pack.js";

/**
 * A store purchase after its store vouched for it (apple-receipts.ts,
 * google-receipts.ts): what the grant needs, the same for both stores.
 */
export interface VerifiedPurchase {
  store: IapStore;
  /** The store's id of this one transaction: the key of the grant. */
  transactionId: string;
  originalTransactionId: string | null;
  productId: string;
  /** How many were bought in this one transaction (coin packs; else 1). */
  quantity: number;
  /** The account token the purchase carries (arena_iap_accounts), if any. */
  token: string | null;
  environment: "Production" | "Sandbox";
  purchasedAt: string;
  /** Refunded or revoked already. */
  revoked: boolean;
  /** Still waiting (Ask to Buy, a pending payment): grant nothing yet. */
  pending: boolean;
  /** What the store sent, kept with the record. */
  receipt: string;
}

/** A refund or revocation the store told us of. */
export interface StoreRevocation {
  store: IapStore;
  transactionId: string;
}

/** A purchase the store refused to vouch for: never granted. */
export class ReceiptRefused extends Error {}
