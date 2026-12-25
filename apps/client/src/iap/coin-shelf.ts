/**
 * The Shop's coin packs, on the Today tab (docs/coin-packs.md, "The
 * screen"), drawn from the purchase state (coin-purchase.ts) read live. No
 * pack to sell (the server's switch, no store, no price from it): no shelf.
 *
 * Colours (docs/ui-themes.md): each pack's coins read in gold, as every coin
 * amount does, and its one button is gold and says the store's own price.
 */
import { COIN_PACKS } from "../../../../packages/shared/src/coin-packs";
import { t } from "../i18n";
import { coinIcon } from "../menu-icons";
import { coins } from "../shop-ui";
import { actions, button, esc } from "../ui/components";
import { coinOffers, coinPacksState, type CoinOffer } from "./coin-purchase";
import { packPicture } from "./pack-art";

/** The two biggest take the wider tiles, whichever packs the store prices. */
const WIDE = new Set(COIN_PACKS.slice(-2).map((p) => p.productId));
/** Past this many characters ("Rp 329.000,00") a price takes smaller type. */
const LONG_PRICE = 9;

function packTile(pack: CoinOffer, canBuy: boolean) {
  const { busy } = coinPacksState();
  const amount = t("shop.founder.coins", { coins: coins(pack.coins) });
  const size = `${WIDE.has(pack.productId) ? " is-wide" : ""}${pack.price.length > LONG_PRICE ? " is-long-price" : ""}`;
  return `<li class="coin-pack${size}" data-coin-pack="${esc(pack.productId)}"><span class="coin-pack-art" aria-hidden="true">${packPicture(pack.productId)}</span><b class="coin-pack-amount">${coinIcon("coin-pack-coin")}<span>${esc(coins(pack.coins))}</span></b>${button(
    pack.price,
    {
      kind: "primary",
      disabled: !canBuy || !!busy,
      attrs: {
        "data-coins-buy": pack.productId,
        "aria-label": `${amount}, ${pack.price}`,
      },
    },
  )}</li>`;
}

export function coinShelf() {
  const packs = coinOffers();
  if (!packs.length) return "";
  const { status, busy, note } = coinPacksState();
  const canBuy = !!status?.canBuy;
  const line = canBuy ? note : t("shop.coins.guest");
  return `<section class="coin-shelf" data-coin-shelf aria-busy="${!!busy}"><h3 class="coin-shelf-title">${esc(t("shop.coins.title"))}</h3>${line ? `<p class="ui-note coin-shelf-note" role="status">${esc(line)}</p>` : ""}<ul class="coin-packs">${packs.map((p) => packTile(p, canBuy)).join("")}</ul></section>`;
}

/**
 * Too few coins: how to earn them first; then, where coin packs are sold,
 * the way to them in the place of the Buy that can't be pressed.
 */
export function shortActions(earnLabel: string, buy: string) {
  const earn = button(earnLabel, {
    icon: "missions",
    attrs: { "data-fit-missions": true },
  });
  const packs = button(t("shop.coins.get"), {
    icon: "coin",
    attrs: { "data-fit-coin-packs": true },
  });
  return actions(earn, coinOffers().length ? packs : buy);
}
