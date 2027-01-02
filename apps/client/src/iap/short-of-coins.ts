/**
 * What the Shop offers when a price is more than the purse: how to earn coins
 * first; then, where coin packs are sold, the way to them (coin-panel.ts) in
 * the place of the Buy that can't be pressed.
 */
import { t } from "../i18n";
import { actions, button, esc } from "../ui/components";
import { sellsCoins } from "./coin-purchase";

export function shortActions(earnLabel: string, buy: string, missing?: string) {
  const earn = button(earnLabel, {
    icon: "missions",
    attrs: { "data-fit-missions": true },
  });
  return actions(earn, packsOr(buy, missing));
}

/** A Buy that can't be pressed, or, where packs are sold, the way to them.
 *  `missing`: how many coins, said under it (the cart has no other place). */
export const packsOr = (buy: string, missing?: string) =>
  sellsCoins()
    ? button(t("shop.coins.get"), {
        icon: "coin",
        after:
          missing && `<small class="fit-cart-short">${esc(missing)}</small>`,
        attrs: { "data-fit-coin-packs": true },
      })
    : buy;
