/**
 * "Check your email": the popup after any step that sends a link (sign-up,
 * a password reset, a new email, saving a guest pass) and when a log-in
 * finds the address not confirmed yet. It names the address the mail went
 * to and offers to send it again, once a minute at most (Supabase refuses
 * sooner: its "email sent" limit, 60 s a user by default). It replaced the
 * small line under the form (owner, 19 Dec 2026).
 */
import { authLine } from "./auth-problem";
import { t } from "../i18n";
import type { MessageKey } from "../i18n/lines";
import { actions, button, esc } from "../ui/components";
import { enter, fadeIn, leave } from "../ui/motion";
import "./email-sent.css";

export type EmailSentKind =
  "signup" | "reset" | "change" | "save" | "unconfirmed";

export interface EmailSentOptions {
  kind: EmailSentKind;
  /** Where the link went. */
  email: string;
  /** Send the same mail again; resolves with Supabase's error, if any. */
  resend?: () => Promise<string | undefined>;
  /** Where it shows: an open modal <dialog> it was asked from, or the page. */
  host?: HTMLElement;
}

/** Seconds between two mails to one address (Supabase's own limit). */
export const RESEND_GAP_S = 60;
/** When each address was last sent a mail from this page (ms). */
const lastSent = new Map<string, number>();

/** Note that a mail just went to this address (the step's own send). */
export function noteEmailSent(email: string, now = Date.now()) {
  lastSent.set(email.trim().toLowerCase(), now);
}
/** Whole seconds until this address may be sent another mail (0: now). */
export function resendWait(email: string, now = Date.now()) {
  const at = lastSent.get(email.trim().toLowerCase());
  if (at === undefined) return 0;
  return Math.max(0, Math.ceil((at + RESEND_GAP_S * 1000 - now) / 1000));
}

/** The words for each kind: kicker, title, the line before the address, note. */
const COPY: Record<
  EmailSentKind,
  readonly [MessageKey, MessageKey, MessageKey, MessageKey]
> = {
  signup: [
    "welcome.sent.kicker.signup",
    "welcome.sent.title.signup",
    "welcome.sent.to.signup",
    "welcome.sent.note.signup",
  ],
  reset: [
    "welcome.sent.kicker.reset",
    "welcome.sent.title.reset",
    "welcome.sent.to.reset",
    "welcome.sent.note.reset",
  ],
  change: [
    "welcome.sent.kicker.change",
    "welcome.sent.title.change",
    "welcome.sent.to.change",
    "welcome.sent.note.change",
  ],
  save: [
    "welcome.sent.kicker.save",
    "welcome.sent.title.change",
    "welcome.sent.to.change",
    "welcome.sent.note.save",
  ],
  unconfirmed: [
    "welcome.sent.kicker.unconfirmed",
    "welcome.sent.title.unconfirmed",
    "welcome.sent.to.unconfirmed",
    "welcome.sent.note.unconfirmed",
  ],
};

/** The resend button's words: a countdown while it waits. */
export function resendLabel(wait: number) {
  return wait > 0
    ? t("welcome.sent.resendIn", { seconds: wait })
    : t("welcome.sent.resend");
}

/** The popup's markup (its own function, for the unit test). */
export function emailSentMarkup(o: EmailSentOptions, wait: number) {
  const [kicker, title, to, note] = COPY[o.kind];
  const resend = o.resend
    ? button(resendLabel(wait), {
        icon: "send",
        disabled: wait > 0,
        attrs: { "data-email-resend": true },
      })
    : "";
  return `<div class="ui-scrim email-sent" data-email-sent><div class="ui-modal" role="dialog" aria-modal="true" aria-labelledby="email-sent-title"><div class="ui-modal-body"><span class="ui-kicker">${esc(t(kicker))}</span><b class="ui-title" id="email-sent-title">${esc(t(title))}</b><p class="email-sent-to">${esc(t(to))}</p><p class="email-sent-address">${esc(o.email)}</p><p class="ui-note">${esc(t(note))}</p><p class="ui-note">${esc(t("welcome.sent.spam"))}</p><p class="email-sent-status" role="status" aria-live="polite"></p></div>${actions(resend, button(t("welcome.sent.ok"), { kind: "primary", icon: "check", attrs: { "data-email-ok": true } }))}</div></div>`;
}

/** Show the popup; resolves once it is closed. */
export function showEmailSent(o: EmailSentOptions): Promise<void> {
  return new Promise((resolve) => {
    const host =
      o.host ??
      document.querySelector<HTMLElement>("dialog[open]") ??
      document.body;
    const returnFocus = document.activeElement as HTMLElement | null;
    const wrap = document.createElement("div");
    wrap.innerHTML = emailSentMarkup(o, resendWait(o.email));
    const scrim = wrap.firstElementChild as HTMLElement;
    const resendButton = scrim.querySelector<HTMLButtonElement>(
      "[data-email-resend]",
    );
    const status = scrim.querySelector<HTMLElement>(".email-sent-status")!;
    let timer: ReturnType<typeof setInterval> | undefined;
    let sending = false;
    const tick = () => {
      if (!resendButton) return;
      const wait = resendWait(o.email);
      resendButton.querySelector("span")!.textContent = resendLabel(wait);
      resendButton.disabled = sending || wait > 0;
      if (wait === 0 && timer !== undefined) {
        clearInterval(timer);
        timer = undefined;
      }
    };
    const countDown = () => {
      tick();
      if (resendWait(o.email) > 0 && timer === undefined)
        timer = setInterval(tick, 1000);
    };
    const done = () => {
      clearInterval(timer);
      document.removeEventListener("keydown", onKey, true);
      scrim.style.pointerEvents = "none";
      const modal = scrim.querySelector(".ui-modal");
      void Promise.all([
        leave(scrim, { opacity: 0 }),
        modal &&
          leave(modal, {
            opacity: 0,
            transform: "translateY(10px) scale(.97)",
          }),
      ]).then(() => scrim.remove());
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
      resolve();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        done();
      } else if (event.key === "Tab") {
        // Keep focus inside the popup.
        const stops = Array.from(
          scrim.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"),
        );
        const i = stops.indexOf(document.activeElement as HTMLButtonElement);
        event.preventDefault();
        stops[
          (i + (event.shiftKey ? -1 : 1) + stops.length) % stops.length
        ]?.focus();
      }
    };
    scrim.addEventListener("click", (event) => {
      const target = event.target as Element;
      if (target === scrim || target.closest("[data-email-ok]")) done();
    });
    resendButton?.addEventListener("click", async () => {
      if (!o.resend || sending || resendWait(o.email) > 0) return;
      sending = true;
      tick();
      status.removeAttribute("data-kind");
      status.textContent = t("welcome.sent.sending");
      const error = await o
        .resend()
        .catch((e: unknown) =>
          authLine(e, "sending an email again", t("welcome.sent.failed")),
        );
      sending = false;
      if (error) {
        status.dataset.kind = "error";
        status.textContent = error;
      } else {
        noteEmailSent(o.email);
        status.dataset.kind = "ok";
        status.textContent = t("welcome.sent.again");
      }
      countDown();
    });
    document.addEventListener("keydown", onKey, true);
    host.append(scrim);
    countDown();
    fadeIn([scrim]);
    const modal = scrim.querySelector(".ui-modal");
    if (modal)
      enter(modal, { opacity: 0, transform: "translateY(14px) scale(.95)" });
    scrim.querySelector<HTMLElement>("[data-email-ok]")?.focus();
  });
}
