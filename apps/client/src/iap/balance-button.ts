/**
 * The coin balance in the top bar, one button (accounts.ts renderNav). Where
 * coin packs are sold to this player it carries a round "+" and opens the coin
 * page (coin-page.ts); where they aren't, it is the balance alone and opens
 * the Shop (owner, 1 Jan 2027; docs/coin-packs.md, "The screen").
 *
 * The "+" is quiet on purpose: no badge, no pulse, no dot.
 */
import type { Economy } from "../../../../packages/shared/src/shop";
import { t } from "../i18n";
import { coinChip, coins } from "../shop-ui";
import { esc } from "../ui/components";
import { onCoinPacksChange, sellsCoins } from "./coin-purchase";

/** A disc in the coins' gold with an ink plus, in the coin's own ink ring. */
const PLUS = `<svg class="balance-plus" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M12 6.8v10.4M6.8 12h10.4"/></svg>`;

type Wallet = Pick<Economy, "balance" | "unlimitedCoins">;

/** What the button is called: what it opens, and the coins there are. */
function nameOf(wallet: Wallet | undefined, sells: boolean) {
  if (sells)
    return wallet && !wallet.unlimitedCoins
      ? t("shop.coins.addTo", { coins: coins(wallet.balance) })
      : t("shop.coins.title");
  if (wallet?.unlimitedCoins) return t("welcome.nav.shopUnlimited");
  return wallet
    ? t("welcome.nav.shopCoins", { coins: coins(wallet.balance) })
    : t("welcome.nav.shopYour");
}

export function balanceButton(wallet: Wallet | undefined) {
  const sells = sellsCoins();
  const chip = coinChip(
    wallet?.balance,
    "",
    wallet?.unlimitedCoins,
    true,
    sells ? PLUS : "",
  );
  return `<button class="quiet coin-button${sells ? " has-plus" : ""}" id="account-coins" aria-label="${esc(nameOf(wallet, sells))}"${sells ? ` title="${esc(t("shop.coins.title"))}"` : ""}>${chip}</button>`;
}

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
