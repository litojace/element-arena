import type { Economy } from "../../../../packages/shared/src/shop";
import {
  shopPricesAt,
  type ShopPriceList,
} from "../../../../packages/shared/src/shop-prices";
import { serverNow } from "../server-clock";

/**
 * Which of the two price lists the Shop shows (docs/coin-packs.md, "The day
 * the new prices start"). Read live, never kept: the server's answer carries
 * the moment the new prices start, and its clock says whether that is past.
 */
export const pricesNow = (
  e: Pick<Economy, "newPricesFrom"> | null | undefined,
): ShopPriceList => shopPricesAt(e?.newPricesFrom, serverNow());

/** The longest wait setTimeout can hold; a longer one would ring at once. */
const LONGEST_WAIT = 2 ** 31 - 1;

/**
 * Redraws an open Shop at the moment the new prices start. `watch` with the
 * moment the last answer gave (again at each redraw: it may have moved).
 */
export function priceStartAlarm(ring: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let set: string | null = null;
  const stop = () => {
    clearTimeout(timer);
    timer = undefined;
    set = null;
  };
  const arm = (from: string) => {
    const wait = Date.parse(from) - serverNow();
    if (!(wait > 0)) return;
    timer = setTimeout(
      () => {
        if (wait > LONGEST_WAIT) arm(from);
        else ring();
      },
      Math.min(wait, LONGEST_WAIT),
    );
  };
  return {
    watch(from: string | null | undefined) {
      if ((from ?? null) === set) return;
      stop();
      if (!from) return;
      set = from;
      arm(from);
    },
    stop,
  };
}
