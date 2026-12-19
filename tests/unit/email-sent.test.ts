import { describe, expect, it } from "vitest";
import {
  emailSentMarkup,
  noteEmailSent,
  RESEND_GAP_S,
  resendLabel,
  resendWait,
} from "../../apps/client/src/auth/email-sent";
import { linkCardMarkup } from "../../apps/client/src/auth/landing";

describe("the resend cooldown", () => {
  it("waits Supabase's minute after a mail, per address", () => {
    const now = 1_000_000;
    expect(resendWait("new@example.com", now)).toBe(0);
    noteEmailSent("New@Example.com ", now);
    expect(resendWait("new@example.com", now)).toBe(RESEND_GAP_S);
    expect(resendWait("new@example.com", now + 59_100)).toBe(1);
    expect(resendWait("new@example.com", now + 60_000)).toBe(0);
    expect(resendWait("other@example.com", now)).toBe(0);
  });
  it("counts down on the button", () => {
    expect(resendLabel(42)).toBe("Resend in 42s");
    expect(resendLabel(0)).toBe("Resend");
  });
});

describe("the popup", () => {
  it("names the address, escaped, and puts the main action in gold", () => {
    const html = emailSentMarkup(
      {
        kind: "signup",
        email: 'a"<b>@example.com',
        resend: async () => undefined,
      },
      30,
    );
    expect(html).toContain("a&quot;&lt;b&gt;@example.com");
    expect(html).toContain("Check your email");
    expect(html).toMatch(/class="ui-btn is-primary"[^>]*data-email-ok/);
    // While the minute runs, Resend waits.
    expect(html).toMatch(/<button[^>]*disabled[^>]*data-email-resend/);
  });
  it("has no resend without a way to send", () => {
    expect(
      emailSentMarkup({ kind: "reset", email: "a@example.com" }, 0),
    ).not.toContain("data-email-resend");
  });
});

describe("the email-link page", () => {
  it("offers the web game in gold and tells app players to log in", () => {
    const html = linkCardMarkup("confirmed");
    expect(html).toContain("Go back to TussleTails and log in");
    expect(html).toMatch(/class="ui-btn is-primary"[^>]*data-link-play/);
  });
  it("asks for the new password on a reset link", () => {
    const html = linkCardMarkup("reset");
    expect(html).toContain('name="password"');
    expect(html).toContain('name="confirmPassword"');
    expect(html).toContain('autocomplete="new-password"');
  });
  it("offers one retry, in gold, when the link couldn't be checked", () => {
    const html = linkCardMarkup("failed");
    expect(html).toMatch(/class="ui-btn is-primary"[^>]*data-link-retry/);
    expect(html).toMatch(/class="ui-btn"[^>]*data-link-play/);
  });
});
