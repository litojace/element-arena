/**
 * The coin balance in the top bar, and where coin packs are sold to this
 * player a round "+" beside it (owner, 1 Jan 2027; docs/coin-packs.md, "The
 * screen"). Two buttons, each with its one job: the balance opens the Shop,
 * the "+" the coin packs (coin-panel.ts). accounts.ts renderNav wires them.
 *
 * The "+" is quiet on purpose: no badge, no pulse, no dot.
 */
import type { Economy } from "../../../../packages/shared/src/shop";
import { t } from "../i18n";
import { COIN_PLUS_ART } from "../menu-icons";
import { coinChip, coins } from "../shop-ui";
import { esc } from "../ui/components";
import { sellsCoins } from "./coin-purchase";

type Wallet = Pick<Economy, "balance" | "unlimitedCoins">;

/** What the balance is called: the Shop, and the coins there are. */
function nameOf(wallet: Wallet | undefined) {
  if (wallet?.unlimitedCoins) return t("welcome.nav.shopUnlimited");
  return wallet
    ? t("welcome.nav.shopCoins", { coins: coins(wallet.balance) })
    : t("welcome.nav.shopYour");
}

function addCoinsButton() {
  const name = esc(t("shop.coins.title"));
  return `<button class="quiet" id="account-coins-add" aria-label="${name}" title="${name}" aria-haspopup="dialog"><svg class="balance-plus" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${COIN_PLUS_ART}</svg></button>`;
}

export function balanceButtons(wallet: Wallet | undefined) {
  const chip = coinChip(wallet?.balance, "", wallet?.unlimitedCoins, true);
  const sells = sellsCoins();
  return `<button class="quiet coin-button${sells ? " has-plus" : ""}" id="account-coins" aria-label="${nameOf(wallet)}">${chip}</button>${sells ? addCoinsButton() : ""}`;
}
