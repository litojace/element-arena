import { t, type MessageKey } from "../i18n";
import { ApiProblem, problemLine } from "../net/api-problem";

/*
 * What a refusal from the login service (Supabase Auth) says to the player.
 * It sends a code with each error; the known ones have a line here, in six
 * languages. Its own English text goes to the console only.
 *
 * Privacy: a line says no more than the service did. It answers a wrong
 * password and an unknown address alike, and a sign-up with a taken address
 * as if it were new, so nothing here may tell the two apart.
 */
const LINES: Readonly<Record<string, MessageKey>> = {
  invalid_credentials: "welcome.auth.problem.wrong",
  user_already_exists: "welcome.auth.problem.inUse",
  email_exists: "welcome.auth.problem.inUse",
  weak_password: "welcome.auth.problem.weak",
  same_password: "welcome.auth.problem.samePassword",
  email_address_invalid: "welcome.auth.problem.email",
  over_request_rate_limit: "welcome.auth.problem.tries",
  over_email_send_rate_limit: "welcome.auth.problem.emails",
  anonymous_provider_disabled: "welcome.auth.guest.off",
  signup_disabled: "welcome.auth.unavailable",
  email_provider_disabled: "welcome.auth.unavailable",
  provider_disabled: "welcome.auth.unavailable",
  request_timeout: "hub.toast.noResponse",
  user_banned: "server.account.suspended",
  session_expired: "server.account.expired",
  session_not_found: "server.account.expired",
  bad_jwt: "server.account.expired",
};
/** Errors the service's own client makes, which it tells apart by name. */
const NAMES: Readonly<Record<string, MessageKey>> = {
  // Offline, or the service is away.
  AuthRetryableFetchError: "hub.toast.noResponse",
  AuthSessionMissingError: "server.account.expired",
};

interface AuthFailure {
  name?: string;
  code?: string;
  /** Why a password is weak: "length", "characters", "pwned". */
  reasons?: readonly string[];
}

function lineKey(e: AuthFailure): MessageKey | undefined {
  if (e.code === "weak_password" && e.reasons?.includes("pwned"))
    return "welcome.auth.problem.leaked";
  if (e.code && Object.hasOwn(LINES, e.code)) return LINES[e.code];
  if (e.name && Object.hasOwn(NAMES, e.name)) return NAMES[e.name];
  return undefined;
}

/**
 * The line for a failed login step. An error with no line of its own reads
 * `fallback`, and its reason goes to the console under `doing`.
 */
export function authLine(
  error: unknown,
  doing: string,
  fallback = t("server.any.wentWrong"),
) {
  const known =
    error instanceof ApiProblem
      ? undefined
      : lineKey((error ?? {}) as AuthFailure);
  return known ? t(known) : problemLine(error, doing, fallback);
}
