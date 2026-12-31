import {
  Environment,
  SignedDataVerifier,
  VerificationException,
} from "@apple/app-store-server-library";
import { isCoinPack } from "../../../../packages/shared/src/coin-packs.js";
import type { AppleIapConfig } from "./config.js";
import { ReceiptRefused, type VerifiedPurchase } from "./purchase.js";

/**
 * App Store receipts (docs/iap-research.md §2): StoreKit 2 signed
 * transactions and App Store Server Notifications V2, checked with Apple's
 * own library against Apple's root certificates.
 */
export interface AppleReceipts {
  transaction(jws: string): Promise<VerifiedPurchase>;
  /** A notification: what it asks of us, or null for one we only log. */
  notification(signedPayload: string): Promise<AppleNotice>;
}
export interface AppleNotice {
  id: string;
  kind: string;
  /** The purchase it is about, if any. */
  purchase: VerifiedPurchase | null;
  /** What it asks us to do with the purchase; null: only log it. */
  act: AppleAct | null;
}
export type AppleAct = "grant" | "revoke" | "restore";

const ACTS: Readonly<Record<string, AppleAct>> = {
  /** Bought; the app may have closed before it sent the receipt. */
  ONE_TIME_CHARGE: "grant",
  REFUND: "revoke",
  REVOKE: "revoke",
  /** Apple took a refund back: the player paid after all. */
  REFUND_REVERSED: "restore",
};

/** The type each product has in App Store Connect. */
const typeOf = (productId: string) =>
  isCoinPack(productId) ? "Consumable" : "Non-Consumable";

/**
 * The environment a signed payload claims, read before it is checked, only
 * to pick the verifier that then checks it (App Review and TestFlight buy in
 * the Sandbox but call the production server).
 */
export function claimedEnvironment(jws: string): string | undefined {
  try {
    const body = JSON.parse(
      Buffer.from(jws.split(".")[1] ?? "", "base64url").toString("utf8"),
    ) as { environment?: unknown; data?: { environment?: unknown } };
    const env = body.environment ?? body.data?.environment;
    return typeof env === "string" ? env : undefined;
  } catch {
    return undefined;
  }
}

export function appleReceipts(cfg: AppleIapConfig): AppleReceipts {
  // Online checks (OCSP) ask Apple whether a certificate was revoked.
  const verifiers = {
    Production: new SignedDataVerifier(
      cfg.rootCAs,
      true,
      Environment.PRODUCTION,
      cfg.bundleId,
      cfg.appAppleId,
    ),
    Sandbox: new SignedDataVerifier(
      cfg.rootCAs,
      true,
      Environment.SANDBOX,
      cfg.bundleId,
    ),
  };
  const verifierFor = (signed: string) => {
    const env = claimedEnvironment(signed);
    // Xcode and local StoreKit testing aren't signed by the App Store.
    if (env !== "Production" && env !== "Sandbox")
      throw new ReceiptRefused(`environment ${env ?? "missing"}`);
    if (env === "Production" && !cfg.appAppleId)
      throw new Error("APPLE_APP_APPLE_ID is needed for Production receipts");
    return verifiers[env];
  };
  const refused = (error: unknown): never => {
    if (error instanceof VerificationException)
      throw new ReceiptRefused(`signature: status ${error.status}`);
    throw error;
  };
  const toPurchase = async (jws: string): Promise<VerifiedPurchase> => {
    const tx = await verifierFor(jws)
      .verifyAndDecodeTransaction(jws)
      .catch(refused);
    if (!tx.transactionId || !tx.productId || !tx.purchaseDate)
      throw new ReceiptRefused("transaction without id, product or date");
    if (tx.type !== typeOf(tx.productId))
      throw new ReceiptRefused(`type ${tx.type ?? "missing"}`);
    return {
      store: "apple",
      transactionId: tx.transactionId,
      originalTransactionId: tx.originalTransactionId ?? null,
      productId: tx.productId,
      quantity: tx.quantity ?? 1,
      token: tx.appAccountToken ?? null,
      environment: tx.environment === "Production" ? "Production" : "Sandbox",
      purchasedAt: new Date(tx.purchaseDate).toISOString(),
      revoked: tx.revocationDate != null,
      pending: false,
      receipt: jws,
    };
  };
  return {
    transaction: toPurchase,
    async notification(signedPayload) {
      const n = await verifierFor(signedPayload)
        .verifyAndDecodeNotification(signedPayload)
        .catch(refused);
      const kind = String(n.notificationType ?? "UNKNOWN");
      const id = n.notificationUUID;
      if (!id) throw new ReceiptRefused("notification without id");
      const signedTx = n.data?.signedTransactionInfo;
      const purchase = signedTx ? await toPurchase(signedTx) : null;
      return {
        id,
        kind,
        purchase,
        act: (purchase && ACTS[kind]) || null,
      };
    },
  };
}
