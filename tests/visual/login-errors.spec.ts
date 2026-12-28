import {
  type Browser,
  expect,
  type Locator,
  type Page,
  test,
  type TestInfo,
} from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { bootLikeThePage, fakeEmailAuth, openLogIn } from "./email-link-fakes";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { spills } from "./ui-checks";
import { layoutProblems } from "./ui-measure";

// What the login forms say when the login service refuses
// (auth/auth-problem.ts): a line in the player's language, never the
// service's English, that fits the smallest phone in the longest languages.
const LOCALES_TESTED = Object.keys(MESSAGES) as (keyof typeof MESSAGES)[];
const RAW = "Raw English from the service";
type Step = "__signIn" | "__signUp" | "__recover" | "__guest";
/** The service's client answers `step` with this error, a real Error. */
const refuse = (
  page: Page,
  step: Step,
  { name = "AuthApiError", ...rest }: { name?: string } & object,
) =>
  page.evaluate(
    ({ step, message, more }) => {
      const error = Object.assign(new Error(message), more);
      (window as unknown as Record<string, unknown>)[step] = {
        data: { user: null, session: null },
        error,
      };
    },
    { step, message: RAW, more: { name, ...rest } },
  );

type Words = (typeof MESSAGES)["en"];

/** The log-in form on the smallest phone, and what checks its message. */
async function onPhone(
  browser: Browser,
  info: TestInfo,
  lang: keyof typeof MESSAGES,
  run: (at: {
    page: Page;
    form: Locator;
    words: Words;
    send: () => Promise<void>;
    says: (line: string, name: string) => Promise<void>;
  }) => Promise<void>,
) {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await fakeEmailAuth(page);
    await bootLikeThePage(page);
    await openLogIn(page, lang);
    const form = page.locator("#auth-form");
    const message = page.locator("#auth-message");
    await run({
      page,
      form,
      words: MESSAGES[lang] as Words,
      send: () => form.locator(".auth-submit").click(),
      says: async (line, name) => {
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
      },
    });
  } finally {
    await context.close();
  }
}

for (const lang of ["es", "vi"] as const) {
  test(`logging in explains a refusal in ${lang}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    await onPhone(browser, info, lang, async (at) => {
      const { page, form, words, send, says } = at;
      await form.locator('input[name="email"]').fill("pip@example.com");
      await form.locator('input[name="password"]').fill("password-1");
      await refuse(page, "__signIn", { code: "invalid_credentials" });
      await send();
      await says(words["welcome.auth.problem.wrong"], "wrong");
      await refuse(page, "__signIn", { code: "over_request_rate_limit" });
      await send();
      await says(words["welcome.auth.problem.tries"], "tries");
      await refuse(page, "__signIn", { name: "AuthRetryableFetchError" });
      await send();
      await says(words["hub.toast.noResponse"], "offline");
      await refuse(page, "__signIn", { code: "a_new_one" });
      await send();
      await says(words["server.any.wentWrong"], "unknown");
    });
  });

  test(`signing up, a reset and the guest pass explain a refusal in ${lang}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    await onPhone(browser, info, lang, async (at) => {
      const { page, form, words, send, says } = at;
      await page.click("#auth-forgot");
      await form.locator('input[name="email"]').fill("pip@example.com");
      await refuse(page, "__recover", { code: "over_email_send_rate_limit" });
      await send();
      await says(words["welcome.auth.problem.emails"], "emails");

      await page.click("#auth-switch");
      await page.click('[data-auth-tab="signup"]');
      await form.locator('input[name="displayName"]').fill("Pip");
      await form.locator('input[name="email"]').fill("pip@example.com");
      await form.locator('input[name="password"]').fill("password-1");
      await form.locator('input[name="confirmPassword"]').fill("password-1");
      await refuse(page, "__signUp", { code: "user_already_exists" });
      await send();
      await says(words["welcome.auth.problem.inUse"], "in-use");
      await refuse(page, "__signUp", {
        code: "weak_password",
        reasons: ["pwned"],
      });
      await send();
      await says(words["welcome.auth.problem.leaked"], "leaked");
      // Under a two-row message the guest pass is still whole on the panel.
      const guest = page.locator("#guest-form button[type=submit]");
      await expect(guest).toBeInViewport({ ratio: 1 });
      await refuse(page, "__guest", { code: "anonymous_provider_disabled" });
      await guest.click();
      await says(words["welcome.auth.guest.off"], "guest-off");
    });
  });
}

for (const lang of LOCALES_TESTED)
  test(`every login problem reads in two rows in ${lang}`, async ({
    browser,
  }, info) => {
    await onPhone(browser, info, lang, async ({ page, words }) => {
      await page.evaluate(() => document.fonts.ready);
      const lines = Object.entries(words).filter(([key]) =>
        key.startsWith("welcome.auth.problem."),
      );
      expect(lines.length).toBeGreaterThan(5);
      // Longer, and the guest pass slips under the panel's edge.
      const tall = await page.locator("#auth-message").evaluate((el, all) => {
        const out: string[] = [];
        for (const [key, line] of all) {
          el.textContent = line;
          const row = parseFloat(getComputedStyle(el).lineHeight);
          const rows = Math.round(el.getBoundingClientRect().height / row);
          // (!(…): a line height that isn't a number fails too.)
          if (!(rows <= 2)) out.push(`${key}: ${rows} rows`);
        }
        return out;
      }, lines);
      expect(tall).toEqual([]);
    });
  });

for (const lang of LOCALES_TESTED)
  test(`back to log in takes its own taps in ${lang}`, async ({
    browser,
  }, info) => {
    await onPhone(browser, info, lang, async ({ page }) => {
      await page.click("#auth-forgot");
      await expect(page.locator("#auth-switch")).toBeVisible();
      await settle(page);
      // The privacy link's hit area lay over the longer labels' middle.
      const missed = await page.evaluate(() => {
        const hits = (el: Element) => {
          const r = el.getBoundingClientRect();
          return [0.05, 0.5, 0.95].flatMap((x) =>
            [0.1, 0.5, 0.9]
              .map((y) =>
                document.elementFromPoint(
                  r.left + r.width * x,
                  r.top + r.height * y,
                ),
              )
              .filter((hit) => hit !== el)
              .map(
                (hit) =>
                  `${el.className || "privacy"} at ${x}: ${hit?.className}`,
              ),
          );
        };
        return [
          ...hits(document.getElementById("auth-switch")!),
          ...hits(document.querySelector(".auth-legal a")!),
        ];
      });
      expect(missed).toEqual([]);
    });
  });
