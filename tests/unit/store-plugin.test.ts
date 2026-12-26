import { beforeEach, expect, it, vi } from "vitest";
import { COIN_PACKS } from "../../packages/shared/src/coin-packs";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";

// The phone's store behind the plugin (iap/store-plugin.ts): prices for the
// products it sells, whose purchase a receipt is, and what a rejection means.
const [PACK] = COIN_PACKS;
const native = {
  getProducts: vi.fn(),
  purchaseProduct: vi.fn(),
  getUnfinishedTransactions: vi.fn(),
  finishTransaction: vi.fn(),
};
let platform = "ios";
vi.mock("@capgo/native-purchases", () => ({
  NativePurchases: native,
  PURCHASE_TYPE: { INAPP: "inapp" },
}));
vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: () => true, getPlatform: () => platform },
}));
async function store() {
  vi.resetModules();
  vi.stubGlobal("window", {});
  const m = await import("../../apps/client/src/iap/store-plugin");
  return (await m.storePlugin())!;
}
beforeEach(() => {
  platform = "ios";
  vi.clearAllMocks();
});

it("asks for every price at once, and leaves out what the store doesn't sell", async () => {
  native.getProducts.mockResolvedValue({
    products: [
      { identifier: PACK.productId, priceString: "1,99 €" },
      { identifier: COIN_PACKS[1].productId, priceString: "" },
    ],
  });
  const s = await store();
  expect(await s.prices(COIN_PACKS.map((p) => p.productId))).toEqual({
    [PACK.productId]: "1,99 €",
  });
  expect(native.getProducts).toHaveBeenCalledTimes(1);
});

it("a purchase waiting for approval is pending, a closed sheet cancelled, the rest an error", async () => {
  const s = await store();
  const buy = (why: string) => {
    native.purchaseProduct.mockRejectedValue(new Error(why));
    return s.buy(PACK.productId, "token");
  };
  // The plugin's own words (NativePurchasesPlugin+PurchaseHandling.swift).
  expect(await buy("Transaction pending")).toEqual({ kind: "pending" });
  expect(await buy("User cancelled")).toEqual({ kind: "cancelled" });
  await expect(buy("Unknown error")).rejects.toThrow("Unknown error");
});

it("says whose purchase each unfinished one is, and skips products it doesn't know", async () => {
  const tx = (productIdentifier: string) => ({
    transactionId: "1",
    productIdentifier,
    jwsRepresentation: "a.b.c",
  });
  native.getUnfinishedTransactions.mockResolvedValue({
    transactions: [PACK.productId, FOUNDER_PACK.productId, "another"].map(tx),
  });
  const left = await (await store()).unfinished();
  expect(left.map((r) => r.productId)).toEqual([
    PACK.productId,
    FOUNDER_PACK.productId,
  ]);
});
