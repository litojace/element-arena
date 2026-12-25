import "./suspended-gate.css";
import { t } from "../i18n";
import { iconLabel } from "../menu-icons";
import { focusForTyping } from "../screen-pin";
import { button, esc } from "../ui/components";
import {
  DELETE_WORD,
  deleteAccountForm,
  saysDelete,
} from "./delete-account-form";

/*
 * The welcome screen's panel for a suspended account: it can't play, and it
 * can still be deleted (the server lets that one request through). The
 * suspension stays with the login (migration 20261225210000), which the form
 * says before anything is typed.
 */

export interface SuspendedGateHooks {
  /** A guest pass has no login for the suspension to stay with. */
  guest: boolean;
  /**
   * Delete the account for good; resolves once it's gone (signed out).
   * `purchasesLost`: the player was told that a store purchase goes too.
   */
  deleteAccount(purchasesLost: boolean): Promise<void>;
  otherAccount(): void;
}

/** Fill the gate's card with the panel, and keep it. */
export function showSuspendedGate(
  card: HTMLElement,
  hooks: SuspendedGateHooks,
) {
  const view = { deleting: false, busy: false, purchases: false, message: "" };

  const closed = () =>
    `<p>${esc(t("front.suspended.text"))}</p><div class="gate-actions"><button type="button" class="auth-submit" data-suspended-other>${iconLabel("enter", t("front.otherAccount"))}</button>${button(t("players.delete"), { icon: "trash", kind: "danger", attrs: { "data-suspended-delete": true } })}</div>`;
  const asking = () =>
    `${deleteAccountForm({
      what: [
        t(hooks.guest ? "players.delete.guest" : "players.delete.account"),
        ...(hooks.guest ? [] : [t("front.suspended.stays")]),
      ].join(" "),
      purchases: view.purchases,
      open: true,
      busy: view.busy,
    })}<p class="ui-note pf-delete-message" role="status">${esc(view.message)}</p>`;
  const render = () => {
    card.innerHTML = `<div class="gate-wait gate-suspended${view.deleting ? " is-asking" : ""}" data-suspended><h2>${esc(t("front.suspended.title"))}</h2>${view.deleting ? asking() : closed()}</div>`;
  };
  const input = () => card.querySelector<HTMLInputElement>("form input");
  /** Draw again with the cursor back in the (new, empty) box. */
  const ask = (message = "") => {
    view.message = message;
    render();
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
    render();
    try {
      await hooks.deleteAccount(view.purchases);
    } catch (error) {
      view.busy = false;
      // The server asks again when a store purchase goes with the account:
      // the form then says so itself.
      if ((error as { status?: number }).status === 409) {
        view.purchases = true;
        return ask();
      }
      ask(error instanceof Error ? error.message : t("players.failed"));
    }
  }

  card.onclick = (event) => {
    const on = (selector: string) =>
      (event.target as Element).closest(selector);
    if (on("[data-suspended-other]")) hooks.otherAccount();
    else if (on("[data-suspended-delete]")) {
      view.deleting = true;
      ask();
    } else if (on("[data-profile-delete-cancel]")) {
      Object.assign(view, { deleting: false, message: "" });
      render();
      card.querySelector<HTMLElement>("[data-suspended-delete]")?.focus();
    }
  };
  card.onsubmit = (event) => {
    if (!card.querySelector("[data-suspended]")) return;
    event.preventDefault();
    void remove(input()?.value ?? "");
  };
  render();
}
