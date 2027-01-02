import "./delete-account-form.css";
import type { AccountPurchases } from "../../../../packages/shared/src/account-purchases";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { button, esc } from "../ui/components";

/** What a player types to delete their account. */
export const DELETE_WORD = "DELETE";
/** Whether that is what was typed. */
export const saysDelete = (typed: string) =>
  typed.trim().toUpperCase() === DELETE_WORD;

/**
 * The form that deletes your account, on your card (profile-view.ts): what
 * goes, and a box to type DELETE in, since it can't be undone.
 */
export function deleteAccountForm(o: {
  /** What is removed: an account's, or a guest's. */
  what: string;
  /** What the account bought for real money: said before it is typed away. */
  purchases: AccountPurchases;
  open: boolean;
  busy: boolean;
}) {
  const lost = [
    o.purchases.founder ? t("players.delete.purchases") : "",
    o.purchases.coins ? t("players.delete.boughtCoins") : "",
  ]
    .filter(Boolean)
    .map(
      (line) =>
        `<p class="ui-note pf-delete-purchases" role="alert">${esc(line)}</p>`,
    )
    .join("");
  return `<form class="pf-delete-form" data-profile-delete-form${o.open ? "" : " hidden"}><p class="ui-note">${esc(o.what)}</p>${lost}<label class="pf-delete-label"><span>${t("players.delete.type", { word: `<b>${DELETE_WORD}</b>` })}</span><input name="confirm" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="${t("players.delete.type", { word: DELETE_WORD })}"${o.busy ? " disabled" : ""}></label><span class="pf-delete-actions">${button(t("players.cancel"), { icon: "cancel", size: "s", disabled: o.busy, attrs: { "data-profile-delete-cancel": true } })}<button type="submit" class="ui-btn is-s is-danger"${o.busy ? ' disabled aria-busy="true"' : ""}>${menuIcon("trash")}<span>${t("players.delete.forever")}</span></button></span></form>`;
}
