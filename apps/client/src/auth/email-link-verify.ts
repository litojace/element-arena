/**
 * Turning an email link (email-link.ts) into what happened, with Supabase:
 * the web page (auth/landing.ts) and the app (auth/app-links.ts) both ask
 * here, so a link means the same wherever it opens.
 */
import type { AuthClient } from "@supabase/supabase-js";

type Auth = InstanceType<typeof AuthClient>;
import { authLine } from "./auth-problem";
import { type EmailLink, linkExpired } from "./email-link";

/** The part of Supabase's client this needs (a fake in tests). */
export type LinkAuth = Pick<Auth, "verifyOtp" | "getSession" | "updateUser">;

export type LinkOutcome =
  /** Sign-up confirmed (and signed in on this device). */
  | "confirmed"
  /** The new address is the account's now. */
  | "changed"
  /** A two-address change: this address is done, the other one isn't yet. */
  | "change-halfway"
  /** A reset link: the player chooses the new password next (passwordReset). */
  | "reset"
  /** Already used, or too old: ask for a new email. */
  | "expired"
  /** No answer from Supabase, or an error it didn't explain: try again. */
  | "failed";

/** What an error from Supabase means for the player. */
function outcomeOf(error: { name?: string; code?: string; status?: number }) {
  if (error.name === "AuthRetryableFetchError") return "failed";
  if (linkExpired(error.code) || error.status === 403) return "expired";
  return "failed";
}

/**
 * What the link did. A reset link is not spent here: the token is used only
 * when the player saves the new password (passwordReset), so opening the
 * page alone (or a mail scanner that runs it) never uses it up.
 */
export async function settleEmailLink(
  auth: LinkAuth,
  link: EmailLink,
): Promise<LinkOutcome> {
  if (link.error) return linkExpired(link.error) ? "expired" : "failed";
  if (link.halfway) return "change-halfway";
  if (link.verify) {
    if (link.kind === "reset-password") return "reset";
    const { data, error } = await auth.verifyOtp({
      token_hash: link.verify.tokenHash,
      type: link.verify.type,
    });
    if (error) return outcomeOf(error);
    if (link.kind === "email-changed")
      return data.user ? "changed" : "change-halfway";
    return "confirmed";
  }
  // An older link: Supabase spent it and its client read the session from
  // the hash while starting (detectSessionInUrl).
  const { data } = await auth.getSession();
  if (link.kind === "reset-password") return data.session ? "reset" : "expired";
  if (link.kind === "email-changed") return "changed";
  return "confirmed";
}

export type ResetResult = "done" | "expired" | "failed" | { message: string };

/**
 * Saving the new password from a reset link: the token first, then the
 * password on the session it gives. The token is verified on this page
 * before the first save, whatever session the device already had, so a
 * reset never changes the password of someone else signed in here. A
 * refused password (too weak, the same as before) comes back as a line for
 * the player (auth-problem.ts); the token is spent by then, and the next try sends only the
 * password. An older link (no token) brought its session in the hash,
 * which replaced any other on this device.
 */
export function passwordReset(auth: LinkAuth, link: EmailLink) {
  let verified = !link.verify;
  return async (password: string): Promise<ResetResult> => {
    if (!verified && link.verify) {
      const { error } = await auth.verifyOtp({
        token_hash: link.verify.tokenHash,
        type: "recovery",
      });
      if (error) return outcomeOf(error);
      verified = true;
    } else if (!(await auth.getSession()).data.session) return "expired";
    const { error } = await auth.updateUser({ password });
    if (!error) return "done";
    if (error.name === "AuthRetryableFetchError") return "failed";
    return { message: authLine(error, "saving a new password") };
  };
}
