/**
 * The warning a new guest gets once, when their guest pass is made
 * (accounts.ts, warnNewGuest): what works, what it costs (the pass lives on
 * this device only and can't be recovered), and how to keep it (an email on
 * the player card). Three plain rows, each with its sign; the shared
 * confirm modal (ui/components.ts) frames them.
 */
import type { ConfirmOptions } from "./ui/components";
import { menuIcon } from "./menu-icons";
import "./guest-warning.css";
import { t } from "./i18n";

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
