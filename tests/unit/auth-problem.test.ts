import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
  AuthWeakPasswordError,
} from "@supabase/supabase-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authLine } from "../../apps/client/src/auth/auth-problem";
import { setLocale } from "../../apps/client/src/i18n";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { ApiProblem } from "../../apps/client/src/net/api-problem";

// The login forms used to show the login service's own English ("Invalid
// login credentials") in every language. Each error it explains has a line;
// anything else reads a general one, and its reason goes to the console.

const lines = MESSAGES.vi as Record<string, string>;
let logged: ReturnType<typeof vi.spyOn>;
beforeEach(async () => {
  logged = vi.spyOn(console, "warn").mockImplementation(() => {});
  await setLocale("vi");
});
afterEach(async () => {
  logged.mockRestore();
  await setLocale("en");
});
const refusal = (code: string, message = "Raw English", status = 400) =>
  new AuthApiError(message, status, code);

describe("a refused login step", () => {
  it.each([
    [refusal("invalid_credentials"), "welcome.auth.problem.wrong"],
    [refusal("user_already_exists"), "welcome.auth.problem.inUse"],
    [refusal("email_exists"), "welcome.auth.problem.inUse"],
    [refusal("same_password"), "welcome.auth.problem.samePassword"],
    [refusal("email_address_invalid"), "welcome.auth.problem.email"],
    [refusal("over_request_rate_limit"), "welcome.auth.problem.tries"],
    [refusal("over_email_send_rate_limit"), "welcome.auth.problem.emails"],
    [refusal("anonymous_provider_disabled"), "welcome.auth.guest.off"],
    [refusal("user_banned"), "server.account.suspended"],
    [
      new AuthWeakPasswordError("x", 422, ["length"]),
      "welcome.auth.problem.weak",
    ],
    [
      new AuthWeakPasswordError("x", 422, ["pwned"]),
      "welcome.auth.problem.leaked",
    ],
    [new AuthRetryableFetchError("Failed to fetch", 0), "hub.toast.noResponse"],
    [new AuthSessionMissingError(), "server.account.expired"],
  ])("%s: says %s", (error, key) => {
    expect(authLine(error, "the login form")).toBe(lines[key]);
  });

  it("an error with no line: a general one, the reason logged without the address", () => {
    const error = refusal(
      "unexpected_failure",
      'Error sending to "pip.long@example.com"',
      500,
    );
    expect(authLine(error, "the signup form")).toBe(
      lines["server.any.wentWrong"],
    );
    expect(authLine(error, "sending again", "Chưa gửi được")).toBe(
      "Chưa gửi được",
    );
    const line = String(logged.mock.calls[0][0]);
    expect(line).toContain("the signup form");
    expect(line).toContain("unexpected_failure");
    expect(line).toContain(":email");
    expect(line).not.toContain("pip.long");
    // Nothing at all to go by.
    expect(authLine(undefined, "x")).toBe(lines["server.any.wentWrong"]);
  });

  it("an account the service can't find reads no differently from any other error", () => {
    // It answers a wrong password and an unknown address alike; were it ever
    // to say "user_not_found", the player still isn't told so.
    expect(authLine(refusal("user_not_found"), "x")).toBe(
      lines["server.any.wentWrong"],
    );
  });

  it("our own line stays as it is", () => {
    const own = new ApiProblem("Mở liên kết trước nha.", true);
    expect(authLine(own, "x")).toBe("Mở liên kết trước nha.");
  });
});

it("no login step shows an error's own message", () => {
  const src = join(__dirname, "../../apps/client/src");
  const files = [
    "accounts.ts",
    ...readdirSync(join(src, "auth"))
      .filter((f) => f.endsWith(".ts"))
      .map((f) => `auth/${f}`),
  ];
  const raw = files.flatMap((file) =>
    readFileSync(join(src, file), "utf8")
      .split("\n")
      .map((line, i) => `${file}:${i + 1} ${line.trim()}`)
      .filter((line) => /\b(error|e|reason)\??\.message\b/.test(line)),
  );
  expect(raw).toEqual([]);
});
