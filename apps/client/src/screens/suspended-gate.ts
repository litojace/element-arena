import "./suspended-gate.css";
import { t } from "../i18n";
import { iconLabel } from "../menu-icons";
import { esc } from "../ui/components";
import {
  deletionButton,
  showPanelWithDeletion,
  type GateDeletion,
} from "./gate-deletion";

/*
 * The welcome screen's panel for a suspended account: it can't play, and it
 * can still be deleted (the server lets that one request through).
 */

export interface SuspendedGateHooks extends GateDeletion {
  otherAccount(): void;
}

/** Fill the gate's card with the panel, and keep it. */
export function showSuspendedGate(
  card: HTMLElement,
  hooks: SuspendedGateHooks,
) {
  const around = (content: string, asking = "") =>
    `<div class="gate-wait gate-suspended${asking}" data-suspended><h2>${esc(t("front.suspended.title"))}</h2>${content}</div>`;
  showPanelWithDeletion(card, hooks, {
    markup: () =>
      around(
        `<p>${esc(t("front.suspended.text"))}</p><div class="gate-actions"><button type="button" class="auth-submit" data-suspended-other>${iconLabel("enter", t("front.otherAccount"))}</button>${deletionButton()}</div>`,
      ),
    around: (form) => around(form, " is-deleting"),
    drawn: () => {
      card.querySelector<HTMLElement>("[data-suspended-other]")!.onclick = () =>
        hooks.otherAccount();
    },
  });
}
