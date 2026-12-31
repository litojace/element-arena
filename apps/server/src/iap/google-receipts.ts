import { createHash, createPrivateKey, sign } from "node:crypto";
import type { GoogleIapConfig } from "./config.js";
import {
  ReceiptRefused,
  type StoreRevocation,
  type VerifiedPurchase,
} from "./purchase.js";

/**
 * Google Play receipts, checked with the Google Play Developer API
 * (androidpublisher v3) as the app's service account:
 * - purchases.products.get: is this purchase token real, for this product,
 *   paid, and for which account token (obfuscatedExternalAccountId);
 * - purchases.products.acknowledge: Play refunds a purchase nobody
 *   acknowledges within three days, so the server acknowledges once granted;
 * - purchases.products.consume: the same for a coin pack, which Play then
 *   sells again;
 * - purchases.voidedpurchases.list: refunds and chargebacks (google-voided.ts).
 */
export interface GoogleReceipts {
  purchase(productId: string, purchaseToken: string): Promise<VerifiedPurchase>;
  acknowledge(productId: string, purchaseToken: string): Promise<void>;
  /** A coin pack, once credited: Play can sell it to this player again. */
  consume(productId: string, purchaseToken: string): Promise<void>;
  /** Purchases voided since a time (ms), oldest first. */
  voided(sinceMs: number): Promise<StoreRevocation[]>;
}

const API = "https://androidpublisher.googleapis.com/androidpublisher/v3";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/androidpublisher";

let googleFetch: typeof fetch = (...args) => fetch(...args);
/** Tests answer for Google. */
export function setGoogleFetch(f: typeof fetch) {
  googleFetch = f;
}

/**
 * The grant's key for a Play purchase: its order id, or, for a purchase
 * without one, a hash of its token (tokens can be long).
 */
export function googleTransactionId(
  orderId: string | null | undefined,
  purchaseToken: string,
) {
  return orderId
    ? orderId
    : "token:" +
        createHash("sha256").update(purchaseToken).digest("hex").slice(0, 40);
}

interface ProductPurchase {
  purchaseState?: number;
  orderId?: string;
  purchaseTimeMillis?: string;
  acknowledgementState?: number;
  /** 0: a license tester's test purchase. Absent for a real one. */
  purchaseType?: number;
  obfuscatedExternalAccountId?: string;
  /** Absent for one. */
  quantity?: number;
}

export function googleReceipts(cfg: GoogleIapConfig): GoogleReceipts {
  let access: { token: string; until: number } | null = null;
  const key = createPrivateKey(cfg.privateKey);
  const b64 = (o: unknown) =>
    Buffer.from(JSON.stringify(o)).toString("base64url");
  async function accessToken() {
    if (access && access.until > Date.now() + 60_000) return access.token;
    const iat = Math.floor(Date.now() / 1000);
    const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
      iss: cfg.clientEmail,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat,
      exp: iat + 3600,
    })}`;
    const assertion = `${unsigned}.${sign("RSA-SHA256", Buffer.from(unsigned), key).toString("base64url")}`;
    const res = await googleFetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }),
    });
    if (!res.ok) throw new Error(`Google token: HTTP ${res.status}`);
    const body = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (!body.access_token) throw new Error("Google token: none in answer");
    access = {
      token: body.access_token,
      until: Date.now() + (body.expires_in ?? 3600) * 1000,
    };
    return access.token;
  }
  const call = async (path: string, init: RequestInit = {}) =>
    googleFetch(
      `${API}/applications/${encodeURIComponent(cfg.packageName)}${path}`,
      {
        ...init,
        headers: {
          Authorization: `Bearer ${await accessToken()}`,
          ...(init.body ? { "Content-Type": "application/json" } : {}),
        },
      },
    );
  const productPath = (productId: string, token: string) =>
    `/purchases/products/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(token)}`;
  /** Tell Play we dealt with a purchase. */
  const settle = async (
    how: "acknowledge" | "consume",
    productId: string,
    token: string,
  ) => {
    const res = await call(`${productPath(productId, token)}:${how}`, {
      method: "POST",
      body: "{}",
    });
    // 400 when it was done already: nothing left to do.
    if (!res.ok && res.status !== 400)
      throw new Error(`Play ${how}: HTTP ${res.status}`);
  };

  return {
    async purchase(productId, purchaseToken) {
      const res = await call(productPath(productId, purchaseToken));
      // 400/404: Play doesn't know this token for this product.
      if (res.status === 400 || res.status === 404 || res.status === 410)
        throw new ReceiptRefused(`Play answered HTTP ${res.status}`);
      if (!res.ok) throw new Error(`Play purchase: HTTP ${res.status}`);
      const p = (await res.json()) as ProductPurchase;
      if (!p.purchaseTimeMillis)
        throw new ReceiptRefused("purchase without a time");
      return {
        store: "google",
        transactionId: googleTransactionId(p.orderId, purchaseToken),
        originalTransactionId: null,
        productId,
        quantity: p.quantity ?? 1,
        token: p.obfuscatedExternalAccountId ?? null,
        environment: p.purchaseType === 0 ? "Sandbox" : "Production",
        purchasedAt: new Date(Number(p.purchaseTimeMillis)).toISOString(),
        revoked: p.purchaseState === 1,
        pending: p.purchaseState === 2,
        receipt: purchaseToken,
      };
    },
    acknowledge: (productId, token) => settle("acknowledge", productId, token),
    consume: (productId, token) => settle("consume", productId, token),
    async voided(sinceMs) {
      const out: StoreRevocation[] = [];
      let page: string | undefined;
      do {
        const q = new URLSearchParams({
          startTime: String(sinceMs),
          type: "0",
        });
        if (page) q.set("token", page);
        const res = await call(`/purchases/voidedpurchases?${q}`);
        if (!res.ok)
          throw new Error(`Play voided purchases: HTTP ${res.status}`);
        const body = (await res.json()) as {
          voidedPurchases?: { orderId?: string; purchaseToken?: string }[];
          tokenPagination?: { nextPageToken?: string };
        };
        for (const v of body.voidedPurchases ?? [])
          if (v.purchaseToken)
            out.push({
              store: "google",
              transactionId: googleTransactionId(v.orderId, v.purchaseToken),
            });
        page = body.tokenPagination?.nextPageToken;
      } while (page);
      return out;
    },
  };
}
