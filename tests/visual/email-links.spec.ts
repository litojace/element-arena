import { expect, type Page, test } from "@playwright/test";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { bootLikeThePage, fakeEmailAuth } from "./email-link-fakes";

/**
 * Email links (owner, 19 Dec 2026): in a browser a link opens its own small
 * page (auth/landing.ts), never the game, and every step that sends a link
 * says so in a popup naming the address (auth/email-sent.ts).
 */
const HASH = "0123456789abcdef".repeat(3) + "01234567";
const LANGS = ["en", "es", "vi"] as const;
const SIZES = [
  { name: "667x375", width: 667, height: 375, inset: 0 },
  { name: "844x390", width: 844, height: 390, inset: 47 },
  { name: "852x393-island", width: 852, height: 393, inset: 59 },
  { name: "1440x900", width: 1440, height: 900, inset: 0 },
  // Email is mostly read on a phone held upright: the page reads there too.
  { name: "390x844-portrait", width: 390, height: 844, inset: 0 },
] as const;
type Size = (typeof SIZES)[number];

/** Each page state: its address and, for some, Supabase's answer. */
const STATES = {
  confirmed: { href: `/?auth=email-confirmed&token_hash=${HASH}&type=email` },
  changed: {
    href: `/?auth=email-changed&token_hash=${HASH}&type=email_change`,
  },
  "change-halfway": {
    href: `/?auth=email-changed&token_hash=${HASH}&type=email_change`,
    verify: { data: { user: null, session: null }, error: null },
  },
  reset: { href: `/?auth=reset-password&token_hash=${HASH}&type=recovery` },
  expired: {
    href: `/?auth=email-confirmed&token_hash=${HASH}&type=email`,
    verify: {
      data: { user: null, session: null },
      error: { code: "otp_expired", status: 403, message: "expired" },
    },
  },
  failed: {
    href: `/?auth=email-confirmed&token_hash=${HASH}&type=email`,
    verify: {
      data: { user: null, session: null },
      error: { name: "AuthRetryableFetchError", message: "offline" },
    },
  },
} as const;
type State = keyof typeof STATES;

async function prepare(page: Page, size: Size) {
  await page.setViewportSize({ width: size.width, height: size.height });
  await fakeEmailAuth(page);
  await bootLikeThePage(page);
  if (size.inset)
    await page.addInitScript((inset) => {
      const set = () => {
        const root = document.documentElement.style;
        root.setProperty("--safe-left", `${inset}px`);
        root.setProperty("--safe-right", `${inset}px`);
        root.setProperty("--safe-bottom", "21px");
      };
      document.addEventListener("DOMContentLoaded", set);
    }, size.inset);
}

async function openState(page: Page, state: State, lang: string) {
  const { href, ...answer } = STATES[state] as {
    href: string;
    verify?: unknown;
  };
  if (page.url().startsWith("http"))
    await page.evaluate((verify) => {
      if (verify) localStorage.setItem("fake-verify", JSON.stringify(verify));
      else localStorage.removeItem("fake-verify");
    }, answer.verify ?? null);
  await page.goto(`${href}&lang=${lang}`);
  await expect(page.locator(".link-card")).toHaveAttribute("data-state", state);
}

/** The card and its controls fit, centred, finger-sized; words whole. */
async function checkCard(page: Page, size: Size, name: string) {
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
  const found = await page.evaluate(
    ({ width, inset }) => {
      const out: string[] = [];
      const doc = document.documentElement;
      if (doc.scrollWidth > width)
        out.push(`page scrolls sideways (${doc.scrollWidth})`);
      const card = document
        .querySelector(".link-card")!
        .getBoundingClientRect();
      if (
        card.left < Math.max(16, inset) - 0.5 ||
        card.right > width - Math.max(16, inset) + 0.5
      )
        out.push(`card outside the safe area (${card.left}–${card.right})`);
      const centre = (card.left + card.right) / 2;
      if (Math.abs(centre - width / 2) > 1.5)
        out.push(`card off centre by ${centre - width / 2}`);
      for (const b of document.querySelectorAll<HTMLElement>(
        ".link-card button, .link-card input",
      )) {
        const r = b.getBoundingClientRect();
        const label = b.textContent?.trim() || b.getAttribute("name") || b.type;
        if (b.matches("input[type=checkbox]")) {
          const row = b.closest("label")!.getBoundingClientRect();
          if (row.height < 32) out.push(`${label}: row ${row.height} px tall`);
          continue;
        }
        if (r.height < 44) out.push(`${label}: ${r.height} px tall`);
        if (r.right > card.right + 0.5 || r.left < card.left - 0.5)
          out.push(`${label}: out of the card`);
        if (b.scrollWidth > b.clientWidth + 1) out.push(`${label}: words cut`);
      }
      return out;
    },
    { width: size.width, inset: size.inset },
  );
  expect.soft(found, name).toEqual([]);
  await expectMarksWhole(page, name);
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`email-link page in ${lang} fits ${size.name}`, async ({
      page,
    }, info) => {
      test.setTimeout(180_000);
      await prepare(page, size);
      for (const state of Object.keys(STATES) as State[]) {
        await openState(page, state, lang);
        await checkCard(page, size, `${state} ${lang} ${size.name}`);
        await snap(page, info, `email-link-${state}-${lang}-${size.name}`);
      }
      // The reset form, saved: the done card.
      await openState(page, "reset", lang);
      await page.fill('.link-form input[name="password"]', "new-password-1");
      await page.fill(
        '.link-form input[name="confirmPassword"]',
        "new-password-1",
      );
      await page.click("[data-link-save]");
      await expect(page.locator(".link-card")).toHaveAttribute(
        "data-state",
        "reset-done",
      );
      await checkCard(page, size, `reset-done ${lang} ${size.name}`);
      await snap(page, info, `email-link-reset-done-${lang}-${size.name}`);
    });

test("a confirm link is verified on its page, with the game left unloaded", async ({
  page,
}) => {
  await prepare(page, SIZES[0]);
  await page.goto(STATES.confirmed.href);
  await expect(page.locator(".link-card")).toHaveAttribute(
    "data-state",
    "confirmed",
  );
  const calls = await page.evaluate(
    () => (window as unknown as { __authCalls: unknown[] }).__authCalls,
  );
  expect(calls).toEqual([["verifyOtp", { token_hash: HASH, type: "email" }]]);
  // The token is out of the address bar; the game never started.
  expect(new URL(page.url()).search).toBe("");
  await expect(page.locator("#app-boot")).toHaveCount(0);
  await expect(page.locator(".auth-panel, #server-startup")).toHaveCount(0);
  // Play on the web opens the game.
  await page.click("[data-link-play]");
  await expect(page).toHaveURL(/\/$/);
});

test("a reset link spends its token only when the new password is saved", async ({
  page,
}) => {
  await prepare(page, SIZES[0]);
  await page.goto(STATES.reset.href);
  await expect(page.locator(".link-card")).toHaveAttribute(
    "data-state",
    "reset",
  );
  const calls = () =>
    page.evaluate(
      () =>
        (window as unknown as { __authCalls?: unknown[][] }).__authCalls ?? [],
    );
  expect(await calls()).toEqual([]);
  // Boxes that differ are caught here, before anything is sent.
  await page.fill('.link-form input[name="password"]', "new-password-1");
  await page.fill('.link-form input[name="confirmPassword"]', "new-password-2");
  await page.press('.link-form input[name="confirmPassword"]', "Enter");
  await expect(page.locator(".link-message")).toHaveText(
    "Passwords don't match.",
  );
  expect(await calls()).toEqual([]);
  await page.fill('.link-form input[name="confirmPassword"]', "new-password-1");
  await page.click("[data-link-save]");
  await expect(page.locator(".link-card")).toHaveAttribute(
    "data-state",
    "reset-done",
  );
  expect((await calls()).map((c) => c[0])).toEqual(["verifyOtp", "updateUser"]);
});

/** The welcome screen's sign-in panel, signed out. */
async function openWelcome(page: Page, size: Size, lang: string) {
  await prepare(page, size);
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

/** The popup fits and reads, with the address on it. */
async function checkPopup(page: Page, size: Size, email: string, name: string) {
  const popup = page.locator(".email-sent .ui-modal");
  await expect(popup).toBeVisible();
  await expect(popup.locator(".email-sent-address")).toHaveText(email);
  await page.evaluate(() => document.fonts.ready);
  await settle(page);
  const found = await popup.evaluate((modal, width) => {
    const out: string[] = [];
    const r = modal.getBoundingClientRect();
    if (r.left < 0 || r.right > width)
      out.push(`popup outside the screen (${r.left}–${r.right})`);
    if (r.top < 0 || r.bottom > innerHeight)
      out.push(`popup taller than the screen (${r.top}–${r.bottom})`);
    const buttons = [
      ...modal.querySelectorAll<HTMLElement>(".ui-actions .ui-btn"),
    ];
    for (const b of buttons) {
      const box = b.getBoundingClientRect();
      if (box.height < 44) out.push(`${b.textContent}: ${box.height} px tall`);
      if (b.scrollWidth > b.clientWidth + 1)
        out.push(`${b.textContent}: words cut`);
    }
    const heights = new Set(
      buttons.map((b) => Math.round(b.getBoundingClientRect().height)),
    );
    if (heights.size > 1)
      out.push(`buttons of different heights: ${[...heights]}`);
    return out;
  }, size.width);
  expect.soft(found, name).toEqual([]);
  await expectMarksWhole(page, name);
}

for (const lang of LANGS)
  for (const size of SIZES.slice(0, 4))
    test(`"check your email" after sign-up in ${lang} fits ${size.name}`, async ({
      page,
    }, info) => {
      test.setTimeout(120_000);
      await openWelcome(page, size, lang);
      await page.click('[data-auth-tab="signup"]');
      const form = page.locator("#auth-form");
      await form.locator('input[name="displayName"]').fill("Pip");
      await form
        .locator('input[name="email"]')
        .fill("pip.the.long.address@example.com");
      await form.locator('input[name="password"]').fill("password-1");
      await form.locator('input[name="confirmPassword"]').fill("password-1");
      await form.locator(".auth-submit").click();
      await checkPopup(
        page,
        size,
        "pip.the.long.address@example.com",
        `sign-up ${lang} ${size.name}`,
      );
      // Just sent: Resend waits out Supabase's minute.
      await expect(page.locator("[data-email-resend]")).toBeDisabled();
      // The line under the form is gone: the popup said it.
      await expect(page.locator("#auth-message")).toHaveText("");
      await snap(page, info, `email-sent-signup-${lang}-${size.name}`);
      await page.click("[data-email-ok]");
      await expect(page.locator(".email-sent")).toHaveCount(0);
      // Back on the log-in form, the address filled in.
      await expect(page.locator(".auth-panel")).toHaveAttribute(
        "data-mode",
        "login",
      );
      await expect(page.locator('#auth-form input[name="email"]')).toHaveValue(
        "pip.the.long.address@example.com",
      );
    });

test("a log-in before confirming offers to send the link again", async ({
  page,
}, info) => {
  await openWelcome(page, SIZES[0], "en");
  await page.evaluate(() => {
    (window as unknown as { __signIn: unknown }).__signIn = {
      data: { user: null, session: null },
      error: {
        code: "email_not_confirmed",
        status: 400,
        message: "Email not confirmed",
      },
    };
  });
  const form = page.locator("#auth-form");
  await form.locator('input[name="email"]').fill("pip@example.com");
  await form.locator('input[name="password"]').fill("password-1");
  await form.locator(".auth-submit").click();
  await checkPopup(page, SIZES[0], "pip@example.com", "unconfirmed en 667x375");
  await expect(page.locator(".email-sent .ui-title")).toHaveText(
    "Confirm your email first",
  );
  // Nothing was sent yet: Resend is ready.
  const resend = page.locator("[data-email-resend]");
  await expect(resend).toBeEnabled();
  await resend.click();
  await expect(page.locator(".email-sent-status")).toHaveText(
    "Sent again! Check your inbox.",
  );
  await expect(resend).toBeDisabled();
  await expect(resend).toHaveText(/Resend in \d+s/);
  const calls = await page.evaluate(
    () => (window as unknown as { __authCalls: unknown[][] }).__authCalls,
  );
  expect(calls.at(-1)).toEqual([
    "resend",
    {
      type: "signup",
      email: "pip@example.com",
      options: {
        emailRedirectTo: expect.stringContaining("?auth=email-confirmed"),
      },
    },
  ]);
  await snap(page, info, "email-sent-unconfirmed-en-667x375");
});

test("a reset request shows the popup with the address", async ({
  page,
}, info) => {
  await openWelcome(page, SIZES[0], "en");
  await page.click("#auth-forgot");
  await page.locator('#auth-form input[name="email"]').fill("pip@example.com");
  await page.locator("#auth-form .auth-submit").click();
  await checkPopup(page, SIZES[0], "pip@example.com", "reset en 667x375");
  await expect(page.locator(".email-sent .ui-kicker")).toHaveText(
    "Password reset",
  );
  await snap(page, info, "email-sent-reset-en-667x375");
});
