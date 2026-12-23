/**
 * What an email link brought back (sign-up, password reset, email change),
 * read from the address it opened: the web page's own (auth/landing.ts) or
 * the one iOS hands the app (auth/app-links.ts).
 *
 * Two shapes reach us:
 * - **Links written by our templates** (supabase/templates, since Dec 2026)
 *   point straight at the game, `/?auth=<kind>&token_hash=…&type=…`. Nothing
 *   is spent until the game asks Supabase (`verifyOtp`), so the link works
 *   in any browser or in the app, and a mail scanner that only fetches the
 *   page can't use it up.
 * - **Older links** (`{{ .ConfirmationURL }}`) went through Supabase first and
 *   come back already spent, with the session in the hash
 *   (`#access_token=…&type=signup`), or with an error
 *   (`#error_code=otp_expired`), or, halfway through a two-address email
 *   change, with `#message=…`.
 */
import { readAuthError, readAuthReturn } from "../auth-redirect";
import type { AuthReturn } from "../auth-paths";

/** The returns that are an email link (Apple's sign-in is not). */
export type EmailLinkKind = Exclude<AuthReturn, "auth-callback">;
/** What `verifyOtp` is asked for each kind. */
export type EmailOtpType = "email" | "signup" | "recovery" | "email_change";

const OTP_TYPES: Record<EmailLinkKind, readonly EmailOtpType[]> = {
  "email-confirmed": ["email", "signup"],
  "email-changed": ["email_change"],
  "reset-password": ["recovery"],
};
/** Supabase's token hash: hex today; a little room in case that changes. */
const TOKEN_HASH = /^[A-Za-z0-9_-]{16,256}$/;

export interface EmailLink {
  kind: EmailLinkKind;
  /** From our templates: still to be verified (`verifyOtp`). */
  verify?: { tokenHash: string; type: EmailOtpType };
  /** Supabase's error code: the link was already used or has expired. */
  error?: string;
  /** An older two-address email change: this half is done, the other not. */
  halfway?: boolean;
}

const isEmailKind = (kind: AuthReturn | undefined): kind is EmailLinkKind =>
  !!kind && kind !== "auth-callback";

/** The email link in this address, if it is one. */
export function readEmailLink(href: string): EmailLink | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
  let kind = readAuthReturn(url.pathname, url.search);
  // An older change-email link came back to ?auth=email-confirmed.
  if (kind === "email-confirmed" && hash.get("type") === "email_change")
    kind = "email-changed";
  if (!isEmailKind(kind)) return null;
  const link: EmailLink = { kind };
  const error = readAuthError(url.search, url.hash);
  if (error) link.error = error;
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  if (tokenHash && TOKEN_HASH.test(tokenHash)) {
    // A type that doesn't belong to this kind is a broken link, not a
    // different action: it reads as failed.
    if (type && OTP_TYPES[kind].includes(type))
      link.verify = { tokenHash, type };
    else link.error ??= "bad_link";
  }
  if (
    kind === "email-changed" &&
    hash.has("message") &&
    !hash.has("access_token")
  )
    link.halfway = true;
  return link;
}

const SECRET_KEYS = ["auth", "token_hash", "type"];

/**
 * The address without the link's own words, so a refresh or a shared
 * screenshot carries no token. Supabase's own hash (an older link's
 * session) is left for its client to read and clear.
 */
export function withoutEmailLink(href: string) {
  const url = new URL(href);
  for (const key of SECRET_KEYS) url.searchParams.delete(key);
  return url.pathname + url.search + url.hash;
}

/** An error code that means "this link is spent or too old". */
export function linkExpired(code: string | undefined) {
  return (
    code === "otp_expired" ||
    code === "access_denied" ||
    code === "flow_state_expired" ||
    code === "flow_state_not_found"
  );
}
