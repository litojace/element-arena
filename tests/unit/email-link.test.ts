import { MESSAGES } from "../../apps/client/src/i18n/all";
import { describe, expect, it, vi } from "vitest";
import {
  readEmailLink,
  withoutEmailLink,
} from "../../apps/client/src/auth/email-link";
import {
  type LinkAuth,
  passwordReset,
  settleEmailLink,
} from "../../apps/client/src/auth/email-link-verify";

const SITE = "https://play.tussletails.com";
const HASH = "a".repeat(56);

describe("readEmailLink", () => {
  it("reads the links our templates write", () => {
    expect(
      readEmailLink(
        `${SITE}/?auth=email-confirmed&token_hash=${HASH}&type=email`,
      ),
    ).toEqual({
      kind: "email-confirmed",
      verify: { tokenHash: HASH, type: "email" },
    });
    expect(
      readEmailLink(
        `${SITE}/?auth=reset-password&token_hash=${HASH}&type=recovery`,
      ),
    ).toEqual({
      kind: "reset-password",
      verify: { tokenHash: HASH, type: "recovery" },
    });
    expect(
      readEmailLink(
        `${SITE}/?auth=email-changed&token_hash=${HASH}&type=email_change`,
      ),
    ).toEqual({
      kind: "email-changed",
      verify: { tokenHash: HASH, type: "email_change" },
    });
  });

  it("reads older links that come back spent from Supabase", () => {
    expect(
      readEmailLink(`${SITE}/?auth=email-confirmed#access_token=t&type=signup`),
    ).toEqual({ kind: "email-confirmed" });
    // An older change-email link came back to email-confirmed.
    expect(
      readEmailLink(
        `${SITE}/?auth=email-confirmed#access_token=t&type=email_change`,
      ),
    ).toEqual({ kind: "email-changed" });
    expect(
      readEmailLink(
        `${SITE}/?auth=email-confirmed#error=access_denied&error_code=otp_expired`,
      ),
    ).toEqual({ kind: "email-confirmed", error: "otp_expired" });
    expect(readEmailLink(`${SITE}/email-confirmed`)).toEqual({
      kind: "email-confirmed",
    });
    expect(
      readEmailLink(
        `${SITE}/?auth=email-changed#message=Confirmation+link+accepted`,
      ),
    ).toEqual({ kind: "email-changed", halfway: true });
  });

  it("leaves everything else to the game", () => {
    expect(readEmailLink(`${SITE}/`)).toBeNull();
    expect(readEmailLink(`${SITE}/?room=AB12CD`)).toBeNull();
    // Apple's sign-in comes back to the game, not to the email page.
    expect(readEmailLink(`${SITE}/?auth=auth-callback`)).toBeNull();
    expect(readEmailLink("capacitor://localhost/")).toBeNull();
    expect(readEmailLink("not a url")).toBeNull();
  });

  it("treats a token for another kind of step as a broken link", () => {
    // A recovery token on a sign-up link must never set a password, nor a
    // sign-up token reset one.
    expect(
      readEmailLink(
        `${SITE}/?auth=email-confirmed&token_hash=${HASH}&type=recovery`,
      ),
    ).toEqual({ kind: "email-confirmed", error: "bad_link" });
    expect(
      readEmailLink(
        `${SITE}/?auth=reset-password&token_hash=${HASH}&type=email`,
      ),
    ).toEqual({ kind: "reset-password", error: "bad_link" });
    expect(
      readEmailLink(
        `${SITE}/?auth=reset-password&token_hash=<x>&type=recovery`,
      ),
    ).toEqual({ kind: "reset-password" });
  });

  it("takes the token out of the address", () => {
    expect(
      withoutEmailLink(
        `${SITE}/?auth=email-confirmed&token_hash=${HASH}&type=email&lang=vi`,
      ),
    ).toBe("/?lang=vi");
    expect(
      withoutEmailLink(
        `${SITE}/?auth=email-confirmed#access_token=t&type=signup`,
      ),
    ).toBe("/#access_token=t&type=signup");
  });
});

/** A stand-in for Supabase's auth client. */
function fakeAuth(o: {
  verify?: { error?: object; user?: object | null };
  session?: object | null;
  update?: { error?: object };
}) {
  const auth = {
    verifyOtp: vi.fn(async () => ({
      data: {
        user: o.verify?.user === undefined ? { id: "u" } : o.verify.user,
        session: o.verify?.error ? null : { access_token: "t" },
      },
      error: o.verify?.error ?? null,
    })),
    getSession: vi.fn(async () => ({
      data: { session: o.session ?? null },
      error: null,
    })),
    updateUser: vi.fn(async () => ({
      data: { user: { id: "u" } },
      error: o.update?.error ?? null,
    })),
  };
  return auth as typeof auth & LinkAuth;
}
const link = (href: string) => readEmailLink(`${SITE}${href}`)!;

describe("settleEmailLink", () => {
  it("confirms a sign-up with its token", async () => {
    const auth = fakeAuth({});
    expect(
      await settleEmailLink(
        auth,
        link(`/?auth=email-confirmed&token_hash=${HASH}&type=email`),
      ),
    ).toBe("confirmed");
    expect(auth.verifyOtp).toHaveBeenCalledWith({
      token_hash: HASH,
      type: "email",
    });
  });

  it("says expired for a used or old token, failed with no answer", async () => {
    const href = `/?auth=email-confirmed&token_hash=${HASH}&type=email`;
    expect(
      await settleEmailLink(
        fakeAuth({ verify: { error: { code: "otp_expired", status: 403 } } }),
        link(href),
      ),
    ).toBe("expired");
    expect(
      await settleEmailLink(
        fakeAuth({ verify: { error: { name: "AuthRetryableFetchError" } } }),
        link(href),
      ),
    ).toBe("failed");
    expect(
      await settleEmailLink(
        fakeAuth({}),
        link("/?auth=email-confirmed#error_code=otp_expired"),
      ),
    ).toBe("expired");
  });

  it("tells a finished email change from a half-done one", async () => {
    const href = `/?auth=email-changed&token_hash=${HASH}&type=email_change`;
    expect(await settleEmailLink(fakeAuth({}), link(href))).toBe("changed");
    // Supabase answers the first of two addresses with no user (auth-js
    // _sessionResponse: "secure email_change first-confirmation").
    expect(
      await settleEmailLink(fakeAuth({ verify: { user: null } }), link(href)),
    ).toBe("change-halfway");
  });

  it("never spends a reset token just by opening the link", async () => {
    const auth = fakeAuth({});
    expect(
      await settleEmailLink(
        auth,
        link(`/?auth=reset-password&token_hash=${HASH}&type=recovery`),
      ),
    ).toBe("reset");
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });

  it("reads an older reset link's session", async () => {
    expect(
      await settleEmailLink(
        fakeAuth({ session: { access_token: "t" } }),
        link("/?auth=reset-password#access_token=t&type=recovery"),
      ),
    ).toBe("reset");
    expect(
      await settleEmailLink(fakeAuth({}), link("/?auth=reset-password")),
    ).toBe("expired");
  });
});

describe("passwordReset", () => {
  const resetLink = () =>
    link(`/?auth=reset-password&token_hash=${HASH}&type=recovery`);

  it("verifies the link's token before changing any password", async () => {
    // Someone else is signed in on this device: their password must not
    // change. The token is verified first, which signs in the link's owner.
    const auth = fakeAuth({ session: { access_token: "someone-else" } });
    expect(await passwordReset(auth, resetLink())("new-password")).toBe("done");
    expect(auth.verifyOtp).toHaveBeenCalledWith({
      token_hash: HASH,
      type: "recovery",
    });
    expect(auth.verifyOtp.mock.invocationCallOrder[0]).toBeLessThan(
      auth.updateUser.mock.invocationCallOrder[0],
    );
  });

  it("stops at an expired token without touching the password", async () => {
    const auth = fakeAuth({
      verify: { error: { code: "otp_expired", status: 403 } },
    });
    expect(await passwordReset(auth, resetLink())("new-password")).toBe(
      "expired",
    );
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("spends the token once; a refused password tries again with it", async () => {
    const auth = fakeAuth({
      session: { access_token: "t" },
      update: { error: { code: "same_password", message: "New password…" } },
    });
    const save = passwordReset(auth, resetLink());
    // A line for the player, never the service's own English.
    const said = { message: MESSAGES.en["welcome.auth.problem.samePassword"] };
    expect(await save("weakweak")).toEqual(said);
    expect(await save("weakweak")).toEqual(said);
    expect(auth.verifyOtp).toHaveBeenCalledTimes(1);
  });
});
