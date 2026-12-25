/**
 * Buying, restoring and recovering the Founder pack (docs/founder-pack.md).
 *
 * The order never changes: the store sells, the game server checks the
 * receipt with the store and grants it, and only then is the store's
 * transaction finished. A purchase the server couldn't take yet (no
 * network, a 5xx) stays unfinished and is sent again at the next start
 * (recoverFounder) or when the store delivers it again.
 *
 * The state the Shop's card reads lives here, changed only by the setters
 * below; the card redraws through the `changed` listener.
 */
import {
  FOUNDER_PACK,
  FOUNDER_STATUS_PATH,
  founderGrantSchema,
  founderStatusSchema,
  type FounderStatus,
} from "../../../../packages/shared/src/founder-pack";
import { t } from "../i18n";
import {
  storePlugin,
  type StorePlugin,
  type StoreReceipt,
} from "./store-plugin";

export interface FounderDeps {
  /** The signed-in API (accounts.ts api): throws an Error with `status`. */
  api(path: string, body?: unknown): Promise<unknown>;
  /** Coins and items changed: reload the wallet and the Shop. */
  granted(): void;
  /**
   * The pack is new to this account (not a restore or a resend the server
   * had already counted): thank the player and offer Equip all
   * (founder-celebration.ts).
   */
  celebrate(): void;
}

export type FounderBusy = "buy" | "restore" | null;
export interface FounderState {
  /** Null until the server answered (or when it can't sell). */
  status: FounderStatus | null;
  /** The store's localized price string, never one written in the game. */
  price: string | null;
  /** Whether this device can buy at all (the app, with the store plugin). */
  store: boolean;
  busy: FounderBusy;
  /** The last thing to tell the player, already in their language. */
  note: string;
}

const state: FounderState = {
  status: null,
  price: null,
  store: false,
  busy: null,
  note: "",
};
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());

/** The state, read live by the card. */
export const founderState = (): Readonly<FounderState> => state;
export function onFounderChange(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function setStatus(status: FounderStatus | null) {
  state.status = status;
  changed();
}
function setOffer(store: boolean, price: string | null) {
  state.store = store;
  state.price = price;
  changed();
}
function setBusy(busy: FounderBusy, note = "") {
  state.busy = busy;
  state.note = note;
  changed();
}
function setNote(note: string) {
  state.note = note;
  changed();
}
/** Signed out or another account: forget everything about the last one. */
export function resetFounder() {
  state.status = null;
  state.busy = null;
  state.note = "";
  changed();
}

/**
 * What the Shop shows, where the pack is sold (the server's switch is on)
 * and the app can buy:
 * - "card": the pack, with the store's price or "Yours!";
 * - "restore": Restore Purchases alone. The store gives no price (the
 *   product isn't approved yet, no network), so nothing can be sold, but a
 *   pack already bought must still come back;
 * - null: nothing.
 */
export function founderOffer(
  s: Readonly<FounderState> = state,
): "card" | "restore" | null {
  if (!s.status?.enabled || !s.store) return null;
  return s.status.owned || s.price ? "card" : "restore";
}

/** A store that doesn't answer counts as "no price" after this long. */
const PRICE_WAIT_MS = 8_000;
/** How often an open Shop asks again for a price the store didn't give. */
const PRICE_RETRY_MS = 20_000;

/** The store's price now, or null when it has none or doesn't answer. */
async function askPrice(plugin: StorePlugin): Promise<string | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooLong = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`no answer in ${PRICE_WAIT_MS} ms`)),
      PRICE_WAIT_MS,
    );
  });
  try {
    return await Promise.race([plugin.price(), tooLong]);
  } catch (error) {
    console.warn(`[iap] no price for ${FOUNDER_PACK.productId}:`, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * While the Shop is open: ask the store again for a price it didn't give,
 * so the card comes by itself once there is one. Returns the stop.
 */
export function watchFounderPrice(): () => void {
  let asking = false;
  const timer = setInterval(async () => {
    if (asking || founderOffer() !== "restore") return;
    asking = true;
    const plugin = await storePlugin();
    const price = plugin && (await askPrice(plugin));
    asking = false;
    if (price) setOffer(true, price);
  }, PRICE_RETRY_MS);
  return () => clearInterval(timer);
}

/** Ask the server (and the store, for its price) what to show. */
export async function loadFounder(deps: FounderDeps) {
  const plugin = await storePlugin();
  try {
    setStatus(founderStatusSchema.parse(await deps.api(FOUNDER_STATUS_PATH)));
  } catch {
    // Before the server has the pack, or offline: no card.
    setStatus(null);
    return;
  }
  if (!plugin || !state.status?.enabled) return setOffer(!!plugin, null);
  // A price the store gave before stays when it doesn't answer this time.
  const price = await askPrice(plugin);
  setOffer(true, price ?? state.price);
}

/**
 * What the server said of one receipt. "granted": new to this account's
 * app, even if the store told the server first; "duplicate": the app was
 * told before (a restore, a resend). Either way the store transaction is finished, as it is once "refused" for good.
 */
export type Delivery =
  "granted" | "duplicate" | "pending" | "refused" | "retry";
/** The account has the pack after this receipt. */
const owns = (d: Delivery) => d === "granted" || d === "duplicate";

/** Hand one receipt to the server; finish it once the server has it. */
async function deliver(
  deps: FounderDeps,
  plugin: StorePlugin,
  receipt: StoreReceipt,
): Promise<Delivery> {
  let answer: unknown;
  try {
    answer =
      receipt.store === "apple"
        ? await deps.api("/api/founder/apple", { jws: receipt.jws })
        : await deps.api("/api/founder/google", {
            productId: FOUNDER_PACK.productId,
            purchaseToken: receipt.purchaseToken,
          });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 0;
    // A login to renew, too many requests, the server or the network:
    // keep the purchase for the next try.
    if (!status || status >= 500 || [401, 408, 429].includes(status)) {
      setNote(
        error instanceof Error ? error.message : t("shop.founder.failed"),
      );
      return "retry";
    }
    // The server will never take it (refunded, not ours): clear it.
    await plugin.finish(receipt).catch(() => {});
    setNote(error instanceof Error ? error.message : t("shop.founder.failed"));
    return "refused";
  }
  if ((answer as { pending?: unknown }).pending === true) return "pending";
  const grant = founderGrantSchema.parse(answer);
  await plugin.finish(receipt).catch(() => {
    // Finished next time: the server already counted it once.
  });
  return grant.duplicate ? "duplicate" : "granted";
}

/**
 * After receipts the server took: reload what changed, then celebrate a
 * pack that is new to this account (never one it already had). Says what
 * happened: "none" (nothing owned), "owned" (already counted) or
 * "celebrated" (the thank-you is open, so the card adds no note under it:
 * the LEAD's review, 16 Dec, saw it read through the backdrop).
 */
async function afterGrant(
  deps: FounderDeps,
  outcomes: Delivery[],
): Promise<"none" | "owned" | "celebrated"> {
  if (!outcomes.some(owns)) return "none";
  deps.granted();
  await loadFounder(deps);
  if (!outcomes.includes("granted")) return "owned";
  deps.celebrate();
  return "celebrated";
}

/** Tap Buy: the store's sheet, then the server, then finish. */
export async function buyFounder(deps: FounderDeps) {
  const plugin = await storePlugin();
  const token = state.status?.accountToken;
  if (!plugin || !token || state.busy) return;
  setBusy("buy", t("shop.founder.busy"));
  try {
    const result = await plugin.buy(token);
    if (result.kind === "cancelled") return setBusy(null);
    if (result.kind === "pending")
      return setBusy(null, t("shop.founder.pending"));
    const outcome = await deliver(deps, plugin, result.receipt);
    if (outcome === "pending") return setBusy(null, t("shop.founder.pending"));
    const after = await afterGrant(deps, [outcome]);
    if (after === "none") return setBusy(null, state.note);
    if (after === "celebrated") return setBusy(null);
    setBusy(
      null,
      t("shop.founder.done", { coins: FOUNDER_PACK.coins.toLocaleString() }),
    );
  } catch {
    setBusy(null, t("shop.founder.failed"));
  }
}

/** Restore Purchases: what this store account owns, sent to the server. */
export async function restoreFounder(deps: FounderDeps) {
  const plugin = await storePlugin();
  if (!plugin || state.busy) return;
  setBusy("restore", t("shop.founder.busy"));
  try {
    const receipts = await plugin.restore();
    if (!receipts.length) return setBusy(null, t("shop.founder.nothing"));
    const outcomes: Delivery[] = [];
    for (const r of receipts) outcomes.push(await deliver(deps, plugin, r));
    const after = await afterGrant(deps, outcomes);
    if (after === "none")
      return setBusy(null, state.note || t("shop.founder.nothing"));
    setBusy(null, after === "celebrated" ? "" : t("shop.founder.restored"));
  } catch {
    setBusy(null, t("shop.founder.failed"));
  }
}

let recovering = false;
/**
 * At sign-in: send purchases left unfinished, and listen for ones the store
 * completes later (Ask to Buy, a payment that cleared). Once per app run.
 */
export async function recoverFounder(deps: FounderDeps) {
  const plugin = await storePlugin();
  if (!plugin || recovering) return;
  recovering = true;
  plugin.onUpdate((receipt) => {
    void deliver(deps, plugin, receipt).then((outcome) =>
      afterGrant(deps, [outcome]),
    );
  });
  const left = await plugin.unfinished().catch(() => []);
  const outcomes: Delivery[] = [];
  for (const r of left) outcomes.push(await deliver(deps, plugin, r));
  await afterGrant(deps, outcomes);
}
