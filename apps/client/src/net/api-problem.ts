import { t } from "../i18n";
import { isOperatorText, serverText } from "../i18n/server-text";
import { purchasesOfCode } from "../../../../packages/shared/src/account-purchases";
import { SUSPENDED_CODE } from "../../../../packages/shared/src/accounts";

/*
 * What a failed request to the server's /api says to the player. The raw
 * reason (a dropped connection's "Failed to fetch", a note for whoever runs
 * the server) goes to the console, with no player's id or data; the player
 * reads a line in their language that says what to do.
 */

/** A failed request, worded for the player. */
export class ApiProblem extends Error {
  constructor(
    /** A line for the player, in their language. */
    message: string,
    /**
     * Whether the line says what went wrong ("Your login expired."). Where
     * it can't, a screen has a better one (problemLine's `fallback`).
     */
    readonly specific: boolean,
    /** The server's HTTP status, when the server itself answered. */
    readonly status?: number,
    /** What the server refused, for the game to act on (SUSPENDED_CODE). */
    readonly code?: string,
    /** Too many requests: when the server says to ask again. */
    readonly retryAfterMs?: number,
  ) {
    super(message);
    this.name = "ApiProblem";
  }
}

/** The server refused because the account is suspended. */
export const isSuspended = (error: unknown) =>
  error instanceof ApiProblem && error.code === SUSPENDED_CODE;
/** What the account bought, when the server refused to delete it before the
 * player was told that it goes too; null for any other failure. */
export const untoldPurchases = (error: unknown) =>
  purchasesOfCode((error as { code?: unknown } | null)?.code);

const ID = /[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi;
const EMAIL = /[^\s"'<>(),;:]+@[^\s"'<>(),;:]+/g;
/** Words as the console may keep them: no player's id or address. */
const scrub = (text: string) =>
  text.replace(ID, ":id").replace(EMAIL, ":email");
/** A path as the console may keep it: no player's id, no query. */
const forLog = (path: string) => scrub(path.replace(/\?.*$/, ""));

/** No answer from the server: offline, or the server is away. */
export function unreachable(path: string, cause: unknown) {
  console.warn(`[api] ${forLog(path)}: no answer (${reasonOf(cause)})`);
  return new ApiProblem(t("hub.toast.noResponse"), true);
}

/** An answer that isn't the server's (a proxy's error page, a cut-off reply). */
export function unreadable(path: string, httpStatus: number) {
  console.warn(`[api] ${forLog(path)}: HTTP ${httpStatus}, not JSON`);
  // Without a status: callers act on one as the server's own decision (a
  // refused purchase, a login to forget), and this isn't.
  return new ApiProblem(t("server.any.wentWrong"), false);
}

/** The server said no, with its reason (`error`) and `code` if it gave any. */
export function refused(
  path: string,
  status: number,
  said?: unknown,
  code?: unknown,
  retryAfterMs?: number,
) {
  if (typeof said === "string" && said && !isOperatorText(said))
    return new ApiProblem(
      serverText(said),
      true,
      status,
      typeof code === "string" ? code : undefined,
      retryAfterMs,
    );
  console.warn(
    `[api] ${forLog(path)}: HTTP ${status} (${said || "no reason"})`,
  );
  return new ApiProblem(
    t("server.any.wentWrong"),
    false,
    status,
    undefined,
    retryAfterMs,
  );
}

/**
 * The line a screen shows for a failure: the server's own words when they
 * say what went wrong, `fallback` for anything else. `doing` names the step
 * in the console.
 */
export function problemLine(error: unknown, doing: string, fallback: string) {
  if (error instanceof ApiProblem)
    return error.specific ? error.message : fallback;
  console.warn(`[api] ${doing} failed (${reasonOf(error)})`);
  return fallback;
}

/** Why, for the console: a reply of another shape says where, not what it held. */
function reasonOf(error: unknown) {
  const issues = (error as { issues?: { path: unknown[]; code: string }[] })
    ?.issues;
  if (Array.isArray(issues))
    return `reply's shape: ${issues.map((i) => `${i.path.join(".")} ${i.code}`).join(", ")}`;
  const { name, message, code } = (error ?? {}) as Partial<Error> & {
    code?: unknown;
  };
  if (message === undefined) return scrub(String(error));
  return scrub([name, code, message].filter(Boolean).join(": "));
}
