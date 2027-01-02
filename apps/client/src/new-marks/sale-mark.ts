/**
 * The sale mark (docs/new-marks.md, "The sale mark"): "−20%" on the way into
 * the Shop while a sale there is one this player hasn't seen, and on the tab
 * that has it. Which sales there are is data (`sales`), so a set's discount or
 * a bigger day later needs a line there and nothing else.
 *
 * Seen is kept on this device, per account or guest.
 */
import {
  CHAMPION_SKIN_BY_ID,
  COINS,
  shopPrice,
  type Economy,
} from "../../../../packages/shared/src/shop";
import { t } from "../i18n";
import { pricesNow } from "../screens/price-list";

export interface Sale {
  /** Another one tomorrow, so what was seen today doesn't hide it. */
  key: string;
  /** How much is off, in percent: the number the mark says. */
  percent: number;
}
type SaleEconomy = Pick<Economy, "picks" | "owned" | "newPricesFrom">;

/** What is on sale for this player now, for coins, and not theirs yet. */
function sales(e: SaleEconomy): Sale[] {
  const { day, deal } = e.picks;
  // A Mythical costs Void Shards: no price of its is ever lowered.
  const priced =
    !!deal &&
    CHAMPION_SKIN_BY_ID[deal]?.rarity !== "mythical" &&
    shopPrice(deal, e.owned, deal, pricesNow(e)) !== null;
  return priced
    ? [{ key: `${day}:${deal}`, percent: Math.round(COINS.pickDiscount * 100) }]
    : [];
}
/** The biggest of them: one mark only. */
export const saleToday = (e: SaleEconomy | null | undefined): Sale | null =>
  e ? (sales(e).sort((a, b) => b.percent - a.percent)[0] ?? null) : null;

/** The mark's word, the same on a tile's corner. */
export const percentOff = (percent: number) => `−${percent}%`;

/** The trail's two steps: into the Shop, and to the tab that has the sale. */
export type SaleStep = "shop" | "tab";

export function createSaleSeen(
  storage: () => Pick<Storage, "getItem" | "setItem"> | null,
) {
  const keyOf = (account: string, step: SaleStep) =>
    `ea-sale-seen:${step}:${account}`;
  /** What was seen where storage is blocked: for this visit. */
  const held = new Map<string, string>();
  const last = (key: string) => {
    try {
      return storage()?.getItem(key) ?? held.get(key);
    } catch {
      return held.get(key);
    }
  };
  return {
    /** The sale, if this player hasn't come this far for it yet. */
    waiting: (account: string, step: SaleStep, sale: Sale | null) =>
      sale && last(keyOf(account, step)) !== sale.key ? sale : null,
    /** They have now. False: they had already. */
    saw(account: string, step: SaleStep, sale: Sale | null) {
      const key = keyOf(account, step);
      if (!sale || last(key) === sale.key) return false;
      held.set(key, sale.key);
      try {
        storage()?.setItem(key, sale.key);
      } catch {
        /* Blocked or full: seen for this visit. */
      }
      return true;
    },
  };
}
export type SaleSeen = ReturnType<typeof createSaleSeen>;
/** This device's. */
export const saleSeen = createSaleSeen(() => window.localStorage);

/* --------------------------------------------------------- what is drawn */

const saleWords = (sale: Sale) =>
  `<b aria-hidden="true">${percentOff(sale.percent)}</b><span class="sr-only">${t("fighters.deal.off", { n: sale.percent })}</span>`;
/** On a tab. `gone`: it showed on this visit, and fades where it stands. */
export const saleMark = (sale: Sale, gone = false) =>
  `<i class="lobby-badge is-sale${gone ? " is-gone" : ""}">${saleWords(sale)}</i>`;

/** On a button that stays in the page (the Lobby's rail). Its mark is made
 * once, after the button's word; shown before, it stays there, unseen, so it
 * fades out. */
export function showSaleBadge(
  button: HTMLElement,
  name: string,
  sale: Sale | null,
) {
  let mark = button.querySelector<HTMLElement>(":scope > .lobby-badge.is-sale");
  if (sale && mark?.dataset.sale !== sale.key) {
    mark?.remove();
    button.insertAdjacentHTML("beforeend", saleMark(sale));
    mark = button.lastElementChild as HTMLElement;
    mark.dataset.sale = sale.key;
  }
  mark?.classList.toggle("is-gone", !sale);
  const spoken = sale
    ? `${name}, ${t("fighters.deal.off", { n: sale.percent })}`
    : name;
  if (button.getAttribute("aria-label") !== spoken)
    button.setAttribute("aria-label", spoken);
}
