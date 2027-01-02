/**
 * Buying coin packs (docs/coin-packs.md), as often as a player likes.
 *
 * The order never changes: the store sells, the game server checks the
 * receipt and credits the coins, and only then is the store's transaction
 * finished. Anything but the server's own "dealt with" leaves the purchase
 * unfinished, and it is sent again at the next sign-in (recoverCoins) or when
 * the store delivers it again. The server credits a transaction once, so
 * sending it twice is safe.
 *
 * The state the Shop reads lives here, changed only by the setters below;
 * the Shop redraws through the `changed` listener.
 */
import {
  COIN_PACKS_API,
  SANDBOX_LIMIT_MESSAGE,
  coinCreditSchema,
  coinPacksStatusSchema,
  isCoinPack,
  type CoinCredit,
  type CoinPack,
  type CoinPacksStatus,
} from "../../../../packages/shared/src/coin-packs";
import { t } from "../i18n";
import { serverText } from "../i18n/server-text";
import {
  storePlugin,
  type StorePlugin,
  type StoreReceipt,
} from "./store-plugin";
import {
  askPrices,
  isPending,
  sendReceipt,
  type StoreApi,
} from "./store-server";

export interface CoinDeps {
  api: StoreApi;
  /** The wallet changed: reload it. */
  credited(): void;
  /** Coins this player hears of for the first time: say so. */
  landed(coins: number): void;
}

export interface CoinPacksState {
  /** Null until the server answered (or when it can't sell). */
  status: CoinPacksStatus | null;
  /** The store's localized price by product id, never one written here. */
  prices: Readonly<Record<string, string>>;
  /** The pack being bought. */
  busy: string | null;
  /** The last thing to tell the player, already in their language. */
  note: string;
}
/** A pack the player can see: what it pays, and the store's price. */
export interface CoinOffer extends CoinPack {
  price: string;
}

const state: CoinPacksState = {
  status: null,
  prices: {},
  busy: null,
  note: "",
};
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());

/** The state, read live by the Shop. */
export const coinPacksState = (): Readonly<CoinPacksState> => state;
export function onCoinPacksChange(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function setOffer(
  status: CoinPacksStatus | null,
  prices: CoinPacksState["prices"],
) {
  state.status = status;
  state.prices = prices;
  changed();
}
function setBusy(busy: string | null, note = "") {
  state.busy = busy;
  state.note = note;
  changed();
}
/** Signed out or another account: forget everything about the last one. */
export function resetCoinPacks() {
  state.busy = null;
  state.note = "";
  setOffer(null, {});
}

/**
 * The packs to show: on sale, known to this build (it can draw them), and
 * priced by the store. None of them, and the Shop has no coin section.
 */
export function coinOffers(
  s: Readonly<CoinPacksState> = state,
): readonly CoinOffer[] {
  if (!s.status?.enabled) return [];
  return s.status.packs
    .filter((p) => isCoinPack(p.productId) && s.prices[p.productId])
    .map((p) => ({ ...p, price: s.prices[p.productId] }));
}

/** Is anything sold here? Then the "+" stands beside the balance
 *  (balance-button.ts), and the ways to the packs are there. */
export const sellsCoins = () => coinOffers().length > 0;

/** Tell when packs start or stop being sold here (not on every price). */
export function onCoinSale(changed: () => void) {
  let was = sellsCoins();
  return onCoinPacksChange(() => {
    const now = sellsCoins();
    if (now === was) return;
    was = now;
    changed();
  });
}

/** Ask the server (and the store, for its prices) what to show. */
export async function loadCoinPacks(deps: Pick<CoinDeps, "api">) {
  const plugin = await storePlugin();
  // Where nothing can be bought, nothing is asked.
  if (!plugin) return;
  let status: CoinPacksStatus;
  try {
    status = coinPacksStatusSchema.parse(await deps.api(COIN_PACKS_API));
  } catch {
    // Before the server has the packs, or offline: no packs.
    return setOffer(null, {});
  }
  if (!status.enabled) return setOffer(status, {});
  const now = await askPrices(
    plugin,
    status.packs.map((p) => p.productId).filter(isCoinPack),
  );
  // A price the store gave before stays when it doesn't answer this time.
  setOffer(status, { ...state.prices, ...now });
}

/** What came of one receipt: the server's answer, or why there is none. */
type Delivery =
  | { kind: "done"; credit: CoinCredit }
  | { kind: "pending" }
  | { kind: "kept"; why: string };

/** Safe either way; a tester past the day's limit hears when it lands. */
const whyKept = (error: unknown) => {
  const limit = serverText(SANDBOX_LIMIT_MESSAGE);
  return error instanceof Error && error.message === limit
    ? limit
    : t("shop.coins.kept");
};

/** Hand one receipt to the server; finish it once the server has it. */
async function deliver(
  deps: CoinDeps,
  plugin: StorePlugin,
  receipt: StoreReceipt,
): Promise<Delivery> {
  let credit: CoinCredit;
  try {
    const answer = await sendReceipt(deps.api, COIN_PACKS_API, receipt);
    if (isPending(answer)) return { kind: "pending" };
    credit = coinCreditSchema.parse(answer);
  } catch (error) {
    // Whatever went wrong, the player paid: keep it for the next try.
    console.warn(`[iap] kept ${receipt.productId} for the next try:`, error);
    return { kind: "kept", why: whyKept(error) };
  }
  await plugin.finish(receipt).catch((error: unknown) => {
    // Finished next time: the server already counted it once.
    console.warn(`[iap] couldn't finish ${receipt.productId}:`, error);
  });
  if (credit.outcome !== "other") deps.credited();
  if (credit.first && credit.outcome === "credited") deps.landed(credit.coins);
  return { kind: "done", credit };
}

/** The line under the packs after a purchase ("": landed() said it). */
function noteFor(d: Delivery): string {
  if (d.kind === "pending") return t("shop.coins.pending");
  if (d.kind === "kept") return d.why;
  if (d.credit.outcome === "other") return t("shop.coins.other");
  if (d.credit.outcome === "refunded") return t("shop.coins.refunded");
  return "";
}

/** Tap a pack's price: the store's sheet, then the server, then finish. */
export async function buyCoins(deps: CoinDeps, productId: string) {
  const plugin = await storePlugin();
  const token = state.status?.accountToken;
  if (!plugin || !token || state.busy || !state.prices[productId]) return;
  setBusy(productId, t("shop.store.busy"));
  try {
    const result = await plugin.buy(productId, token);
    if (result.kind === "cancelled") return setBusy(null);
    if (result.kind === "pending")
      return setBusy(null, t("shop.coins.pending"));
    setBusy(null, noteFor(await deliver(deps, plugin, result.receipt)));
  } catch (error) {
    console.warn(`[iap] couldn't buy ${productId}:`, error);
    setBusy(null, t("shop.store.failed"));
  }
}

let listening = false;
/**
 * At sign-in: send the packs left unfinished, and from then on the ones the
 * store completes later (Ask to Buy, a payment that cleared).
 */
export async function recoverCoins(deps: CoinDeps) {
  const plugin = await storePlugin();
  if (!plugin) return;
  if (!listening) {
    listening = true;
    plugin.onUpdate((receipt) => {
      if (isCoinPack(receipt.productId)) void deliver(deps, plugin, receipt);
    });
  }
  const left = await plugin.unfinished().catch((error: unknown) => {
    console.warn("[iap] couldn't read unfinished purchases:", error);
    return [];
  });
  for (const receipt of left)
    if (isCoinPack(receipt.productId)) await deliver(deps, plugin, receipt);
}
