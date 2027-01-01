import "./gate-deletion.css";
import {
  NO_PURCHASES,
  type AccountPurchases,
} from "../../../../packages/shared/src/account-purchases";
import { t } from "../i18n";
import { untoldPurchases } from "../net/api-problem";
import { focusForTyping } from "../screen-pin";
import { button, esc } from "../ui/components";
import {
  DELETE_WORD,
  deleteAccountForm,
  saysDelete,
} from "./delete-account-form";

/*
 * Deleting the account from a panel on the welcome screen, for a player who
 * can't get to their player card: suspended (suspended-gate.ts), or not
 * agreeing to the Terms (terms-gate.ts). The panel turns into the form, and
 * back on Cancel.
 */

export interface GateDeletion {
  /** Signed in with a guest pass: the form says what that deletes. */
  guest: boolean;
  /**
   * Delete the account for good; resolves once it's gone (signed out).
   * `told`: the purchases the player was told go too.
   */
  deleteAccount(told: AccountPurchases): Promise<void>;
}

/** The panel's button that opens the form. */
export const deletionButton = () =>
  button(t("players.delete"), {
    icon: "trash",
    kind: "danger",
    attrs: { "data-gate-delete": true },
  });

/** Draw a panel that has a deletionButton in the gate's card, and keep it. */
export function showPanelWithDeletion(
  card: HTMLElement,
  hooks: GateDeletion,
  panel: {
    /** The card's markup without the form. */
    markup(): string;
    /** The card's markup round the form. */
    around(form: string): string;
    /** The panel was drawn (again): its own buttons are new. */
    drawn(): void;
  },
) {
  const view = { busy: false, purchases: NO_PURCHASES, message: "" };
  const input = () => card.querySelector<HTMLInputElement>("form input");

  const showPanel = () => {
    card.innerHTML = panel.markup();
    panel.drawn();
  };
  const showForm = () => {
    card.innerHTML = panel.around(
      `${deleteAccountForm({
        what: t(
          hooks.guest ? "players.delete.guest" : "players.delete.account",
        ),
        purchases: view.purchases,
        open: true,
        busy: view.busy,
      })}<p class="ui-note pf-delete-message" role="status">${esc(view.message)}</p>`,
    );
  };
  /** Draw the form again with the cursor back in the (new, empty) box. */
  const ask = (message = "") => {
    view.message = message;
    showForm();
    focusForTyping(input());
    // On a small phone the card scrolls: the note under the form shows too.
    if (message)
      card.querySelector("[role=status]")?.scrollIntoView({ block: "nearest" });
  };

  async function remove(typed: string) {
    if (view.busy) return;
    if (!saysDelete(typed))
      return ask(t("players.delete.typeToDelete", { word: DELETE_WORD }));
    view.busy = true;
    view.message = t("players.delete.busy");
    showForm();
    try {
      await hooks.deleteAccount(view.purchases);
    } catch (error) {
      view.busy = false;
      // The server asks again when a store purchase goes with the account:
      // the form then says so itself.
      const purchases = untoldPurchases(error);
      if (purchases) {
        view.purchases = purchases;
        return ask();
      }
      ask(error instanceof Error ? error.message : t("players.failed"));
    }
  }

  card.onclick = (event) => {
    const on = (selector: string) =>
      (event.target as Element).closest(selector);
    if (on("[data-gate-delete]")) ask();
    else if (on("[data-profile-delete-cancel]")) {
      view.message = "";
      showPanel();
      card.querySelector<HTMLElement>("[data-gate-delete]")?.focus();
    }
  };
  card.onsubmit = (event) => {
    // The card holds the log-in form too, once the player is signed out.
    if (!card.querySelector("[data-profile-delete-form]")) return;
    event.preventDefault();
    void remove(input()?.value ?? "");
  };
  showPanel();
}
