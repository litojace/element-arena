/**
 * The warning a new guest gets once, on their first Lobby (accounts.ts,
 * warnNewGuest): what works, what it costs (the pass lives on
 * this device only and can't be recovered), and how to keep it (an email on
 * the player card). Three plain rows, each with its sign; the shared
 * confirm modal (ui/components.ts) frames them.
 */
import type { ConfirmOptions } from "./ui/components";
import { menuIcon } from "./menu-icons";
import "./guest-warning.css";
import { t } from "./i18n";

/** The guest who hasn't answered it yet: a new pass plays the training match
 *  first, and may close the game before they are back on the Lobby. */
const OWED_KEY = "arena-guest-untold";
export function oweGuestWarning(account: string) {
  try {
    localStorage.setItem(OWED_KEY, account);
  } catch {
    /* No storage: nor is the guest pass kept. */
  }
}
export function guestWarningOwed(account: string) {
  try {
    return localStorage.getItem(OWED_KEY) === account;
  } catch {
    return false;
  }
}
export function guestWarningAnswered() {
  try {
    localStorage.removeItem(OWED_KEY);
  } catch {
    /* As above. */
  }
}

export const GUEST_WARNING_ROWS = [
  {
    tone: "ok",
    icon: "check",
    lines: "ok",
  },
  {
    tone: "danger",
    icon: "lock",
    lines: "danger",
  },
  {
    tone: "accent",
    icon: "save",
    lines: "keep",
  },
] as const;

export function guestWarning(): ConfirmOptions {
  const rows = GUEST_WARNING_ROWS.map(
    (r) =>
      `<li class="gw-row is-${r.tone}"><span class="gw-sign" aria-hidden="true">${menuIcon(r.icon)}</span><span class="gw-text"><b>${t(`front.guest.${r.lines}.title`)}</b><small>${t(`front.guest.${r.lines}.text`)}</small></span></li>`,
  ).join("");
  return {
    kicker: t("front.guest.kicker"),
    title: t("front.guest.title"),
    lines: [],
    extra: `<ul class="gw-rows" data-guest-warning>${rows}</ul>`,
    cancel: t("front.guest.gotIt"),
    cancelIcon: "check",
    confirm: t("front.guest.save"),
    confirmIcon: "save",
  };
}
