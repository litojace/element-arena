import "./terms-gate.css";
import { t } from "../i18n";
import { iconLabel } from "../menu-icons";
import { PRIVACY_URL } from "../native";
import { button, esc } from "../ui/components";
import {
  deletionButton,
  showPanelWithDeletion,
  type GateDeletion,
} from "./gate-deletion";

/*
 * The welcome screen's panel that asks a player to agree to the Terms before
 * the Lobby opens: once when they sign up or start as a guest, once for those
 * who already play, and again for a change that matters (TERMS_VERSION).
 * Both pages open in the browser; the panel waits. Somebody who says no can
 * log out, or delete the account.
 */

export interface TermsGateHooks extends GateDeletion {
  termsUrl: string;
  /** Resolves once the agreement is kept; the gate then opens by itself. */
  agree(): Promise<void>;
  logOut(): void;
}

const page = (url: string, name: string) =>
  `<a class="ui-btn terms-page" href="${esc(url)}" target="_blank" rel="noopener"><span>${esc(name)}</span></a>`;

/** Fill the gate's card with the panel. */
export function showTermsGate(card: HTMLElement, hooks: TermsGateHooks) {
  showPanelWithDeletion(card, hooks, {
    markup: () =>
      `<div class="gate-wait gate-terms" data-terms-gate><h2>${esc(t("front.terms.title"))}</h2><p>${esc(t("front.terms.accept"))}</p><p>${esc(t("front.terms.minors"))}</p><div class="terms-pages">${page(hooks.termsUrl, t("front.terms.name"))}${page(PRIVACY_URL, t("settings.privacy"))}</div><div class="gate-actions"><button type="button" class="auth-submit" data-terms-agree>${iconLabel("check", t("front.terms.agree"))}</button><div class="terms-no">${button(t("settings.logout"), { icon: "leave", kind: "danger", attrs: { "data-terms-leave": true } })}${deletionButton()}</div></div><p class="ui-note" role="status" hidden></p></div>`,
    around: (form) =>
      `<div class="gate-wait gate-terms is-deleting" data-terms-gate><h2>${esc(t("players.delete"))}</h2>${form}</div>`,
    drawn: () => wire(card, hooks),
  });
}

/** Agree and Log out. */
function wire(card: HTMLElement, hooks: TermsGateHooks) {
  const agree = card.querySelector<HTMLButtonElement>("[data-terms-agree]")!;
  const note = card.querySelector<HTMLElement>("[role=status]")!;
  agree.onclick = async () => {
    agree.disabled = true;
    note.hidden = true;
    try {
      await hooks.agree();
    } catch (error) {
      agree.disabled = false;
      note.hidden = false;
      note.textContent =
        error instanceof Error ? error.message : t("players.failed");
    }
  };
  card.querySelector<HTMLElement>("[data-terms-leave]")!.onclick = () =>
    hooks.logOut();
}
