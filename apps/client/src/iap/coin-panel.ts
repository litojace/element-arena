/**
 * The coin packs, apart from everything bought with coins (docs/coin-packs.md,
 * "The screen"): a window as big as five packs need, over wherever the player
 * is (owner, 1 Jan 2027). The Lobby, the Plaza or the Shop behind it goes on
 * as it was. It opens from the "+" beside the balance (balance-button.ts) and
 * from a price too high to pay (short-of-coins.ts), and is drawn from the
 * purchase state (coin-purchase.ts), read live.
 *
 * Colors (docs/ui-themes.md): each pack's coins read in gold, as every coin
 * amount does, the bonus on top is a chip of its own, and its one button is
 * gold and says the store's own price.
 */
import { t } from "../i18n";
import { licenseLine } from "../legal/terms-page";
import { coinIcon } from "../menu-icons";
import { coins } from "../shop-ui";
import { button, esc, iconButton } from "../ui/components";
import { openModalWindow, type ModalWindow } from "../ui/modal-window";
import {
  buyCoins,
  coinOffers,
  coinPacksState,
  loadCoinPacks,
  onCoinPacksChange,
  sellsCoins,
  type CoinDeps,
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

/** What is in the window now: the packs, or a guest's way to them. */
function panelBody() {
  const { status, busy, note } = coinPacksState();
  const canBuy = !!status?.canBuy;
  const offers = coinOffers();
  // The longest price sets the type of all five, one size (coin-panel.css).
  const longest = Math.max(...offers.map((p) => p.price.length));
  const news = canBuy ? note : t("shop.coins.guest");
  // A guest's prices can't be pressed: the one thing to press is this.
  const save = canBuy ? "" : saveAccountButton();
  return `<div class="coin-panel-body" aria-busy="${!!busy}"><div class="coin-panel-top"><p class="ui-note coin-panel-line" role="status">${esc(news || t("shop.coins.what"))}</p>${save}</div><ul class="coin-packs" style="--price-length:${longest}">${offers
    .map((p) => packTile(p, canBuy))
    .join("")}</ul>${canBuy ? licenseLine() : ""}</div>`;
}
function panelMarkup() {
  const title = esc(t("shop.coins.title"));
  return `<div class="ui-scrim coin-scrim"><section class="ui-modal coin-panel" role="dialog" aria-modal="true" aria-label="${title}"><header class="ui-panel-head"><h3 class="coin-panel-title">${title}</h3>${iconButton("cancel", t("fighters.close"), { class: "ui-close", "data-modal-close": true })}</header>${panelBody()}</section></div>`;
}

export interface CoinPanelHooks {
  /** Who the coins are for. */
  coinPacks: CoinDeps;
  /** A guest saves the account first, and comes back here. */
  saveAccount(): void;
}

let current: ModalWindow | undefined;

/** Open it, once; nothing where no packs are sold. */
export function openCoinPanel(hooks: CoinPanelHooks) {
  if (current || !sellsCoins()) return;
  const panel = openModalWindow({
    markup: panelMarkup(),
    mayDismiss: () => !coinPacksState().busy,
    onTap: (d) => {
      if (d.coinsBuy) void buyCoins(hooks.coinPacks, d.coinsBuy);
      else if (d.saveAccount !== undefined) {
        panel.close();
        hooks.saveAccount();
      }
    },
    onClose: () => {
      stop();
      leftHub.disconnect();
      current = undefined;
    },
  });
  current = panel;
  const redraw = () => {
    // Signed out: nothing is sold any more.
    if (!sellsCoins()) return panel.close();
    const held = (
      document.activeElement as HTMLElement | null
    )?.closest<HTMLElement>(".coin-panel [data-coins-buy]")?.dataset.coinsBuy;
    panel.window.querySelector(".coin-panel-body")!.outerHTML = panelBody();
    if (!held) return;
    const again = panel.window.querySelector<HTMLButtonElement>(
      `[data-coins-buy="${CSS.escape(held)}"]:enabled`,
    );
    // While it is being bought no price can be pressed: the window holds it.
    (again ?? panel.window).focus({ preventScroll: true });
  };
  const stop = onCoinPacksChange(redraw);
  // A match or the story takes the screen: the top bar goes, and this with it.
  const leftHub = new MutationObserver(() => {
    if (!document.body.classList.contains("hub-active")) panel.close();
  });
  leftHub.observe(document.body, { attributeFilter: ["class"] });
  void loadCoinPacks(hooks.coinPacks);
}
