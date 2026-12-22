/**
 * The page an email link opens in a browser (owner, 19 Dec 2026): sign-up
 * confirmed, a new email, a new password, or a link that has expired. It
 * says what happened, tells app players to go back to the app and log in,
 * and offers the web game to those who play here. The game itself doesn't
 * load (boot.ts sends these addresses here instead of to main.ts).
 *
 * The session it may get (a confirmed sign-up signs in) is kept where the
 * game keeps it (auth-storage.ts), so "Play on the web" opens the game
 * signed in. A reset link's new password is chosen here, on this page:
 * the token stays unspent until it is saved (email-link-verify.ts).
 */
import "../ui/tokens.css";
import "../ui/components.css";
import "./landing.css";
import painting from "../art/loading-art/startup-art-rest-market.webp";
import { t } from "../i18n";
import type { MessageKey } from "../i18n/lines";
import { applyUiTheme } from "../ui-theme";
import { actions, button, esc } from "../ui/components";
import { supabaseAuth } from "../supabase-auth";
import { storage, storageKey } from "../auth-storage";
import { type EmailLink, withoutEmailLink } from "./email-link";
import {
  type LinkAuth,
  type LinkOutcome,
  passwordReset,
  settleEmailLink,
} from "./email-link-verify";

/** What the card shows: a link's outcome, the wait first, the reset done. */
export type PageState = "checking" | LinkOutcome | "reset-done";

interface StateCopy {
  kicker: MessageKey;
  title: MessageKey;
  text?: MessageKey;
  /** The line for app players. */
  app?: MessageKey;
}
const COPY: Record<Exclude<PageState, "checking" | "reset">, StateCopy> = {
  confirmed: {
    kicker: "welcome.link.confirmed.kicker",
    title: "welcome.link.confirmed.title",
    text: "welcome.link.confirmed.text",
    app: "welcome.link.app.login",
  },
  changed: {
    kicker: "welcome.link.changed.kicker",
    title: "welcome.link.changed.title",
    text: "welcome.link.changed.text",
    app: "welcome.link.app.newEmail",
  },
  "change-halfway": {
    kicker: "welcome.link.halfway.kicker",
    title: "welcome.link.halfway.title",
    text: "welcome.link.halfway.text",
  },
  "reset-done": {
    kicker: "welcome.link.resetDone.kicker",
    title: "welcome.link.resetDone.title",
    text: "welcome.link.resetDone.text",
    app: "welcome.link.app.newPassword",
  },
  expired: {
    kicker: "welcome.link.expired.kicker",
    title: "welcome.link.expired.title",
    text: "welcome.link.expired.text",
  },
  failed: {
    kicker: "welcome.link.failed.kicker",
    title: "welcome.link.failed.title",
    text: "welcome.link.failed.text",
  },
};

const playButton = (primary: boolean) =>
  button(t("welcome.link.play"), {
    kind: primary ? "primary" : "default",
    icon: "enter",
    attrs: { "data-link-play": true },
  });

const resetForm = () =>
  `<form class="link-form" data-link-reset novalidate><label class="link-field"><span>${esc(t("welcome.auth.newPassword"))}</span><input name="password" type="password" minlength="8" maxlength="128" required autocomplete="new-password" placeholder="${esc(t("welcome.auth.password.placeholder"))}"></label><label class="link-field"><span>${esc(t("welcome.auth.confirmPassword"))}</span><input name="confirmPassword" type="password" minlength="8" maxlength="128" required autocomplete="new-password" placeholder="${esc(t("welcome.auth.confirmPassword.placeholder"))}"></label><label class="link-check"><input type="checkbox" data-link-show><span>${esc(t("welcome.auth.showPassword"))}</span></label><p class="link-message" role="status" aria-live="polite"></p></form>`;

/** The card's markup for a state (its own function, for the unit test). */
export function linkCardMarkup(state: PageState) {
  const head = (kicker: string, title: string) =>
    `<img class="link-wordmark" src="/assets/wordmark-small.svg" alt="TussleTails" width="545" height="358"><span class="ui-kicker">${esc(kicker)}</span><h1 class="ui-title" id="link-title">${esc(title)}</h1>`;
  if (state === "checking")
    return `<div class="ui-modal-body">${head("TussleTails", t("welcome.link.checking"))}</div>`;
  if (state === "reset")
    return `<div class="ui-modal-body">${head(t("welcome.link.reset.kicker"), t("welcome.link.reset.title"))}${resetForm()}</div>${actions(button(t("welcome.link.reset.save"), { kind: "primary", icon: "lock", attrs: { "data-link-save": true } }))}`;
  const copy = COPY[state];
  const buttons =
    state === "failed"
      ? [
          playButton(false),
          button(t("welcome.link.retry"), {
            kind: "primary",
            icon: "again",
            attrs: { "data-link-retry": true },
          }),
        ]
      : [playButton(true)];
  return `<div class="ui-modal-body">${head(t(copy.kicker), t(copy.title))}${copy.text ? `<p class="link-text">${esc(t(copy.text))}</p>` : ""}${copy.app ? `<p class="link-app">${esc(t(copy.app))}</p>` : ""}</div>${actions(...buttons)}`;
}

/** Open the email-link page in place of the game. */
export async function openEmailLinkPage(link: EmailLink) {
  applyUiTheme();
  const root = document.documentElement;
  root.classList.add("link-page-root");
  const app = document.getElementById("app")!;
  app.innerHTML = `<main class="link-page" style="--link-art:url('${painting}')"><section class="ui-modal link-card" aria-labelledby="link-title" aria-live="polite"></section></main>`;
  const card = app.querySelector<HTMLElement>(".link-card")!;
  const client = supabaseAuth(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_ANON_KEY,
    storage,
    storageKey,
  );
  // The token stays out of the address bar from here (a refresh, a
  // screenshot); Supabase's client has read the address already.
  history.replaceState(history.state, "", withoutEmailLink(location.href));
  const show = (state: PageState) => {
    card.dataset.state = state;
    card.innerHTML = linkCardMarkup(state);
    if (state === "reset" && client) wireReset(card, client.auth, link, show);
  };
  card.addEventListener("click", (event) => {
    const target = event.target as Element;
    if (target.closest("[data-link-play]")) location.assign("/");
    else if (target.closest("[data-link-retry]")) void settle();
  });
  const settle = async () => {
    show("checking");
    if (!client) return show("failed");
    try {
      show(await settleEmailLink(client.auth, link));
    } catch {
      show("failed");
    }
  };
  show("checking");
  // The boot screen (index.html) steps aside for this page.
  window.dispatchEvent(new Event("arena:ready"));
  await settle();
}

/** The reset form: both boxes alike, then the password saved. */
function wireReset(
  card: HTMLElement,
  auth: LinkAuth,
  link: EmailLink,
  show: (state: PageState) => void,
) {
  const form = card.querySelector<HTMLFormElement>("[data-link-reset]")!;
  const save = card.querySelector<HTMLButtonElement>("[data-link-save]")!;
  const message = form.querySelector<HTMLElement>(".link-message")!;
  const reset = passwordReset(auth, link);
  const say = (text: string) => {
    message.dataset.kind = "error";
    message.textContent = text;
  };
  form
    .querySelector<HTMLInputElement>("[data-link-show]")!
    .addEventListener("change", (event) => {
      const shown = (event.target as HTMLInputElement).checked;
      form
        .querySelectorAll<HTMLInputElement>("input[name]")
        .forEach((input) => (input.type = shown ? "text" : "password"));
    });
  const submit = async () => {
    const fields = new FormData(form);
    const password = String(fields.get("password") ?? "");
    if (password.length < 8) return say(t("welcome.link.reset.short"));
    if (password !== fields.get("confirmPassword"))
      return say(t("welcome.auth.mismatch"));
    save.disabled = true;
    message.removeAttribute("data-kind");
    message.textContent = t("welcome.auth.wait");
    const result = await reset(password).catch(() => "failed" as const);
    save.disabled = false;
    if (result === "done") show("reset-done");
    else if (result === "expired") show("expired");
    else if (result === "failed") say(t("welcome.link.failed.text"));
    else say(result.message);
  };
  // The save button sits in the card's bar, outside the form: Enter in
  // either box saves as well.
  form.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || !(event.target instanceof HTMLInputElement))
      return;
    if (event.target.type === "checkbox") return;
    event.preventDefault();
    void submit();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void submit();
  });
  save.addEventListener("click", () => void submit());
}
