import { expect, type Page } from "@playwright/test";

/**
 * The email steps' fakes, for email-links.spec.ts. The harness starts the
 * game itself (harness/entry.ts imports main.ts) and its Supabase stub is
 * always signed in, so a spec rewrites both as it loads them, as
 * welcome.spec.ts does, rather than changing the shared harness:
 * - the entry runs the game's real first script (boot.ts), which sends an
 *   email link to its page (auth/landing.ts);
 * - the stub is signed out and answers the email calls. Each call is noted
 *   in window.__authCalls; window.__verify (or localStorage "fake-verify",
 *   which outlives a page load), __update, __signIn, __signUp, __guest and
 *   __recover replace an answer. Google's token (google-sign-in.spec.ts)
 *   is refused after it is noted.
 */
const EMAIL_CALLS = `
    getSession: async () => ({ data: { session: null } }),
    verifyOtp: async (p) => {
      (w.__authCalls ??= []).push(["verifyOtp", p]);
      const saved = localStorage.getItem("fake-verify");
      return w.__verify ?? (saved ? JSON.parse(saved) : null) ?? {
        data: { user: { id: "u" }, session: { access_token: "t", refresh_token: "r", expires_in: 3600, user: { id: "u" } } },
        error: null,
      };
    },
    updateUser: async (p) => {
      (w.__authCalls ??= []).push(["updateUser", p]);
      return w.__update ?? { data: { user: { id: "u" } }, error: null };
    },
    signUp: async (p) => {
      (w.__authCalls ??= []).push(["signUp", p]);
      return w.__signUp ?? { data: { user: { id: "u" }, session: null }, error: null };
    },
    signInAnonymously: async () =>
      w.__guest ?? { data: { user: null, session: null }, error: { message: "Offline harness" } },
    resend: async (p) => {
      (w.__authCalls ??= []).push(["resend", p]);
      return { data: {}, error: null };
    },
    signInWithPassword: async (p) => {
      (w.__authCalls ??= []).push(["signInWithPassword", p]);
      return w.__signIn ?? { data: { user: null, session: null }, error: { message: "Offline harness" } };
    },
    signInWithIdToken: async (p) => {
      (w.__authCalls ??= []).push(["signInWithIdToken", p]);
      return { data: { user: null, session: null }, error: { message: "Offline harness" } };
    },
    resetPasswordForEmail: async (email, o) => {
      (w.__authCalls ??= []).push(["resetPasswordForEmail", email, o]);
      return w.__recover ?? { data: {}, error: null };
    },`;

export async function fakeEmailAuth(page: Page) {
  await page.route("**/stubs.ts*", async (route) => {
    const response = await route.fetch();
    const text = await response.text();
    const at = "getSession: async () => ({ data: { session } }),";
    if (!text.includes(at)) throw new Error("stubs.ts: getSession moved");
    const own = "signInWithPassword: async () =>";
    if (!text.includes(own))
      throw new Error("stubs.ts: signInWithPassword moved");
    // The stub's own log-in steps aside for the one above.
    const body = text
      .replace(at, EMAIL_CALLS)
      .replace(own, "offlineSignIn: async () =>");
    await route.fulfill({ response, body });
  });
  // The age question was answered on this device (age-gate.ts).
  await page.addInitScript(() => localStorage.setItem("arena-age", "ok"));
}

/** The log-in form in `lang`, signed out, with the calls above. */
export async function openLogIn(page: Page, lang: string) {
  await page.goto(`/?lang=${lang}`);
  await expect(page.locator(".auth-panel")).toBeVisible();
  await expect(page.locator("#server-startup")).toHaveCount(0);
  // A new player meets the sign-up form first; the log-in is a tab away.
  await page.click('[data-auth-tab="login"]');
  await expect(page.locator(".auth-panel")).toHaveAttribute(
    "data-mode",
    "login",
  );
}

/** Start through boot.ts, as the real page does (index.html). */
export async function bootLikeThePage(page: Page) {
  await page.route("**/entry.ts*", async (route) => {
    const response = await route.fetch();
    const text = await response.text();
    const main =
      /import "(\/@fs\/[^"]*\/apps\/client\/src)\/main\.ts(?:\?[^"]*)?";/.exec(
        text,
      );
    if (!main) throw new Error("entry.ts: the import of main.ts moved");
    await route.fulfill({
      response,
      body: text.replace(main[0], `import "${main[1]}/boot.ts";`),
    });
  });
}
