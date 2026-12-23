import { expect, test, type Page } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { bootLikeThePage, fakeEmailAuth, openLogIn } from "./email-link-fakes";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { spills } from "./ui-checks";
import { layoutProblems } from "./ui-measure";

// What the login forms say when the login service refuses
// (auth/auth-problem.ts): a line in the player's language, never the
// service's English, that fits the smallest phone in the longest languages.
const RAW = "Raw English from the service";
type Step = "__signIn" | "__signUp" | "__recover" | "__guest";
const refuse = (page: Page, step: Step, error: object) =>
  page.evaluate(
    ({ step, error }) =>
      ((window as unknown as Record<string, unknown>)[step] = {
        data: { user: null, session: null },
        error,
      }),
    { step, error: { name: "AuthApiError", message: RAW, ...error } },
  );

for (const lang of ["es", "vi"] as const)
  test(`the login forms explain a refusal in ${lang}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const m = MESSAGES[lang];
      await fakeEmailAuth(page);
      await bootLikeThePage(page);
      await openLogIn(page, lang);
      const form = page.locator("#auth-form");
      const says = async (line: string, name: string) => {
        const message = page.locator("#auth-message");
        await expect(message).toHaveText(line);
        await settle(page);
        // The whole line is on the screen, not under its edge.
        await expect(message).toBeInViewport({ ratio: 1 });
        const shot = `login-${lang}-${name}`;
        await expectMarksWhole(page, shot);
        await snap(page, info, shot);
        await expect(page.locator("body")).not.toContainText(RAW);
        expect(await layoutProblems(page, { phone: true }), name).toEqual([]);
        expect(await spills(page, ".auth-panel"), name).toEqual([]);
      };
      const send = () => form.locator(".auth-submit").click();

      await form.locator('input[name="email"]').fill("pip@example.com");
      await form.locator('input[name="password"]').fill("password-1");
      await refuse(page, "__signIn", { code: "invalid_credentials" });
      await send();
      await says(m["welcome.auth.problem.wrong"], "wrong");
      await refuse(page, "__signIn", { code: "over_request_rate_limit" });
      await send();
      await says(m["welcome.auth.problem.tries"], "tries");
      await refuse(page, "__signIn", { name: "AuthRetryableFetchError" });
      await send();
      await says(m["hub.toast.noResponse"], "offline");
      await refuse(page, "__signIn", { code: "a_new_one" });
      await send();
      await says(m["server.any.wentWrong"], "unknown");

      await page.click("#auth-forgot");
      await form.locator('input[name="email"]').fill("pip@example.com");
      await refuse(page, "__recover", { code: "over_email_send_rate_limit" });
      await send();
      await says(m["welcome.auth.problem.emails"], "emails");

      await page.click("#auth-switch");
      await page.click('[data-auth-tab="signup"]');
      await form.locator('input[name="displayName"]').fill("Pip");
      await form.locator('input[name="email"]').fill("pip@example.com");
      await form.locator('input[name="password"]').fill("password-1");
      await form.locator('input[name="confirmPassword"]').fill("password-1");
      await refuse(page, "__signUp", { code: "user_already_exists" });
      await send();
      await says(m["welcome.auth.problem.inUse"], "in-use");
      await refuse(page, "__signUp", {
        code: "weak_password",
        reasons: ["pwned"],
      });
      await send();
      await says(m["welcome.auth.problem.leaked"], "leaked");
      await refuse(page, "__guest", { code: "anonymous_provider_disabled" });
      await page.locator("#guest-form button[type=submit]").click();
      await says(m["welcome.auth.guest.off"], "guest-off");
    } finally {
      await context.close();
    }
  });
