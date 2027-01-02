/**
 * The coin page: the coin packs, apart from everything bought with coins
 * (docs/coin-packs.md, "The screen"). It opens from the balance's "+" in the
 * top bar and from a price too high to pay, takes the Shop's whole panel and
 * has no tabs: its × leads back to where the player was (owner, 1 Jan 2027).
 * Drawn from the purchase state (coin-purchase.ts), read live.
 *
 * Colors (docs/ui-themes.md): each pack's coins read in gold, as every coin
 * amount does, the bonus on top is a chip of its own, and its one button is gold and says the store's own price.
 */
import { t } from "../i18n";
import { licenseLine } from "../legal/terms-page";
import { coinIcon } from "../menu-icons";
import { coins } from "../shop-ui";
import { actions, button, esc, iconButton } from "../ui/components";
import {
  coinOffers,
  coinPacksState,
  sellsCoins,
  type CoinOffer,
} from "./coin-purchase";
import { packPicture } from "./pack-art";
import { saveAccountButton } from "./save-account";

function packTile(pack: CoinOffer, canBuy: boolean) {
  const { busy } = coinPacksState();
  // Seen: the base, and the bonus on top as a chip. Heard, on the button:
  // both and their sum, which is what the purchase brings.
  const sum = pack.bonus
    ? t("shop.coins.sum", {
        base: coins(pack.base),
        bonus: coins(pack.bonus),
        total: coins(pack.coins),
      })
    : t("shop.founder.coins", { coins: coins(pack.coins) });
  const bonus = pack.bonus
    ? `<span class="coin-pack-bonus">${coinIcon("coin-pack-coin")}<span><i class="coin-pack-plus">+</i>${esc(coins(pack.bonus))}</span></span>`
    : "";
  return `<li class="coin-pack" data-coin-pack="${esc(pack.productId)}"><span class="coin-pack-art" aria-hidden="true">${packPicture(pack.productId)}</span><b class="coin-pack-amount" aria-hidden="true">${coinIcon("coin-pack-coin")}<span>${esc(coins(pack.base))}</span></b><span class="coin-pack-extra" aria-hidden="true">${bonus}</span>${button(
    pack.price,
    {
      kind: "primary",
      disabled: !canBuy || !!busy,
      attrs: {
        "data-coins-buy": pack.productId,
        "aria-label": `${sum}, ${pack.price}`,
      },
    },
  )}</li>`;
}

/** The page's two parts: its masthead, and the packs.
 * `back`: it was opened over another place of this screen, which its ×
 * brings back; else the × closes the screen, as every × does. */
export function coinPage(back: boolean) {
  const { status, busy, note } = coinPacksState();
  const canBuy = !!status?.canBuy;
  const offers = coinOffers();
  // The longest price sets the type of all five, one size (coin-page.css).
  const longest = Math.max(...offers.map((p) => p.price.length));
  const news = canBuy ? note : t("shop.coins.guest");
  // A guest's prices can't be pressed: the one thing to press is this.
  const save = canBuy ? "" : saveAccountButton("coins");
  const close = back
    ? iconButton("cancel", t("shop.coins.back"), {
        class: "ui-close",
        "data-fit-coins-back": true,
      })
    : iconButton("cancel", t("fighters.back"), {
        class: "ui-close",
        "data-ui-close": true,
      });
  return {
    head: `<h3 class="coin-page-title">${esc(t("shop.coins.title"))}</h3>${close}`,
    packs: `<section class="coin-page" aria-label="${esc(t("shop.coins.title"))}" aria-busy="${!!busy}"><div class="coin-page-top"><p class="ui-note coin-page-line" role="status">${esc(news || t("shop.coins.what"))}</p>${save}</div><ul class="coin-packs" style="--price-length:${longest}">${offers
      .map((p) => packTile(p, canBuy))
      .join("")}</ul>${canBuy ? licenseLine() : ""}</section>`,
  };
}

/**
 * Too few coins: how to earn them first; then, where coin packs are sold,
 * the way to them in the place of the Buy that can't be pressed.
 */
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
