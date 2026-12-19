/**
 * Email links that open the iPhone app (Universal Links, docs/ios-app.md):
 * iOS hands the app the link's address instead of opening Safari, when the
 * app is installed and play.tussletails.com lists it
 * (public/.well-known/apple-app-site-association). Read here with the same
 * parser as the web page (email-link.ts).
 */
import { t } from "../i18n";
import type { MessageKey } from "../i18n/lines";
import { isNativeApp } from "../native";
import { type EmailLink, readEmailLink } from "./email-link";
import {
  type LinkAuth,
  type LinkOutcome,
  passwordReset,
  type ResetResult,
  settleEmailLink,
} from "./email-link-verify";

/**
 * Call `onLink` for each email link the app is opened with: the one that
 * started it, and any later one while it runs. Does nothing in a browser.
 */
export async function listenForEmailLinks(onLink: (link: EmailLink) => void) {
  if (!isNativeApp()) return;
  const { App } = await import("@capacitor/app");
  const seen = new Set<string>();
  const take = (url: string | undefined) => {
    if (!url || seen.has(url)) return;
    seen.add(url);
    const link = readEmailLink(url);
    if (link) onLink(link);
  };
  await App.addListener("appUrlOpen", (event) => take(event.url));
  // A cold start: the link may have come before the listener above.
  take((await App.getLaunchUrl())?.url);
}

export interface AppLinkHooks {
  notify: (message: string, kind?: "ok" | "warn" | "error") => void;
  /** A reset link: open the new-password form, which saves with `save`. */
  reset: (save: (password: string) => Promise<ResetResult>) => void;
}

/** What each outcome says in the app, as a toast (the web page's words). */
const TOAST: Partial<
  Record<LinkOutcome, [MessageKey, MessageKey, "ok" | "error"]>
> = {
  confirmed: [
    "welcome.link.confirmed.title",
    "welcome.link.confirmed.text",
    "ok",
  ],
  changed: ["welcome.link.changed.title", "welcome.link.changed.text", "ok"],
  "change-halfway": [
    "welcome.link.halfway.title",
    "welcome.link.halfway.text",
    "ok",
  ],
  expired: ["welcome.link.expired.title", "welcome.link.expired.text", "error"],
  failed: ["welcome.link.failed.title", "welcome.link.failed.text", "error"],
};

/**
 * An email link opened in the app: verified here, so a confirmed sign-up
 * is signed in at once (Supabase announces the session to accounts.ts).
 */
export async function appEmailLink(
  auth: LinkAuth,
  link: EmailLink,
  hooks: AppLinkHooks,
) {
  const outcome = await settleEmailLink(auth, link).catch(
    () => "failed" as const,
  );
  if (outcome === "reset") return hooks.reset(passwordReset(auth, link));
  const toast = TOAST[outcome];
  if (toast) hooks.notify(`${t(toast[0])} ${t(toast[1])}`, toast[2]);
}
