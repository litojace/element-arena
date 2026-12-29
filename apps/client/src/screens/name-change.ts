/**
 * What changing your name costs, and the sheet that asks before it happens
 * (screens/profile.ts opens it). Rules and markup only, no DOM. The first
 * change is free; the ones after cost NAME_CHANGE_COINS. The numbers here
 * are what the player agrees to: the server is told the price shown and
 * refuses it if it isn't the price now.
 */
import {
  NAME_CHANGE_COINS,
  NAME_CHANGE_DAYS,
  nameChangePrice,
  type NameStatus,
} from "../../../../packages/shared/src/accounts";
import { t } from "../i18n";
import { esc, price, type ConfirmOptions } from "../ui/components";
import type { ProfileData } from "./profile-view";

const num = (n: number) => n.toLocaleString("en-US");

export interface NameBill {
  /** Coins for this change (0: free). */
  price: number;
  balance: number;
  /** Coins left after it. */
  after: number;
  /** Coins missing (0: enough). */
  short: number;
  /** Testers pay nothing. */
  unlimited: boolean;
}

/** The bill for a change now; null until its price and your coins are known. */
export function nameBill(
  d: Pick<ProfileData, "nameStatus" | "coins">,
): NameBill | null {
  if (!d.nameStatus || !d.coins) return null;
  const cost = nameChangePrice(d.nameStatus);
  const { balance, unlimitedCoins } = d.coins;
  return {
    price: cost,
    balance,
    after: balance - cost,
    short: unlimitedCoins ? 0 : Math.max(0, cost - balance),
    unlimited: !!unlimitedCoins,
  };
}

/** The rule beside your name while you can change it ("" until known). */
export function nameRule(s: NameStatus | null) {
  if (!s) return "";
  return nameChangePrice(s) === 0
    ? t("players.name.firstFree")
    : t("players.name.every", {
        coins: num(NAME_CHANGE_COINS),
        days: NAME_CHANGE_DAYS,
      });
}

/** The sheet: name now and new, the price, the coins left, the next change. */
export function nameConfirm(
  current: string,
  name: string,
  bill: NameBill,
): ConfirmOptions {
  const free = t("players.name.free");
  const next = t("players.name.inDays", { days: NAME_CHANGE_DAYS });
  const coins = (n: number) =>
    bill.unlimited ? t("fighters.confirm.unlimited") : price(n);
  return {
    kicker: t("players.name.yours"),
    title: t("players.name.ask"),
    lines: [
      [t("players.name.now"), esc(current)],
      [t("players.name.newShort"), `<b>${esc(name)}</b>`],
      [
        t("players.name.next"),
        // A free change says what the next one costs before you use it up.
        bill.price
          ? next
          : `<span class="pf-name-next">${next} · ${price(NAME_CHANGE_COINS)}</span>`,
      ],
      [
        t("fighters.confirm.price"),
        bill.price ? price(bill.price) : `<b>${free}</b>`,
      ],
    ],
    // Too few coins: what you have, and below it how many are missing.
    total: bill.short
      ? [t("fighters.confirm.coins"), coins(bill.balance)]
      : [t("fighters.confirm.after"), coins(bill.after)],
    extra: bill.short
      ? `<p class="ui-note pf-name-short">${t("fighters.pet.needCoins", { n: num(bill.short) })}</p>`
      : undefined,
    confirm: t("players.name.change"),
    confirmAfter: bill.price ? price(bill.price) : `<span>${free}</span>`,
    blocked: bill.short > 0,
  };
}
