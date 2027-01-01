import { expect, type Page, test } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { bootLikeThePage, fakeEmailAuth, openLogIn } from "./email-link-fakes";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { spills } from "./ui-checks";
import { layoutProblems } from "./ui-measure";

// "Continue with Google" in the Android app, where the iPhone app has
// Apple's button (native-app/app-platform.ts, auth/google-button.ts).

/** Capacitor's Android bridge, whose Google sheet answers `sheet`. */
const asAndroid = (page: Page, sheet: "token" | "cancelled" | "failed") =>
  page.addInitScript((sheet) => {
    const w = window as any;
    w.androidBridge = { postMessage() {} };
    w.Capacitor = {
      PluginHeaders: [
        {
          name: "GoogleSignIn",
          methods: [{ name: "authorize", rtype: "promise" }],
        },
      ],
      nativePromise: async (_plugin: string, _method: string, o: unknown) => {
        w.__googleAsked = o;
        if (sheet === "token") return { identityToken: "google-token" };
        throw Object.assign(new Error("Raw English"), { code: sheet });
      },
    };
  }, sheet);

for (const size of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 852, height: 393 },
  { width: 1440, height: 900 },
]) {
  const phone = size.width < 1000;
  test.describe(`${size.width}x${size.height}`, () => {
    test.use({ viewport: size, isMobile: phone, hasTouch: phone });
    for (const lang of ["en", "es", "vi"] as const)
      test(`the Android app offers Google, whole, in ${lang}`, async ({
        page,
      }, info) => {
        await fakeEmailAuth(page);
        await asAndroid(page, "token");
        await bootLikeThePage(page);
        await openLogIn(page, lang);
        const button = page.locator("#auth-google");
        await expect(button).toHaveText(MESSAGES[lang]["welcome.auth.google"]);
        await expect(page.locator("#auth-apple")).toHaveCount(0);
        await button.scrollIntoViewIfNeeded();
        await settle(page);
        const google = (await button.boundingBox())!;
        const submit = (await page.locator(".auth-submit").boundingBox())!;
        // As wide as the log-in button and as tall as the panel's other
        // second button; on a phone a finger's 44 px reaches past them
        // (ui/phone-fit.css).
        const guest = page.locator(".auth-guest .auth-secondary");
        expect(
          Math.abs(google.height - (await guest.boundingBox())!.height),
        ).toBeLessThan(1);
        const reach = await button.evaluate((b) => {
          const own = b.getBoundingClientRect().height;
          const around = parseFloat(getComputedStyle(b, "::after").height);
          return Math.max(own, around || 0);
        });
        expect(reach).toBeGreaterThanOrEqual(44);
        expect(Math.abs(google.width - submit.width)).toBeLessThan(1);
        const shot = `google-${lang}-${size.width}`;
        await expectMarksWhole(page, shot);
        await snap(page, info, shot);
        expect(await layoutProblems(page, { phone })).toEqual([]);
        expect(await spills(page, ".auth-panel")).toEqual([]);
      });
  });
}

test("a browser has no Google button", async ({ page }) => {
  await fakeEmailAuth(page);
  await bootLikeThePage(page);
  await openLogIn(page, "en");
  await expect(page.locator("#auth-google")).toHaveCount(0);
});

test("Google's token goes to Supabase with the nonce it was made for", async ({
  page,
}) => {
  await fakeEmailAuth(page);
  await asAndroid(page, "token");
  await bootLikeThePage(page);
  await openLogIn(page, "en");
  await page.locator("#auth-google").click();
  await expect
    .poll(() => page.evaluate(() => (window as any).__authCalls?.at(-1)))
    .toEqual([
      "signInWithIdToken",
      {
        provider: "google",
        token: "google-token",
        nonce: expect.stringMatching(/^[0-9a-f]{64}$/),
      },
    ]);
  expect(
    await page.evaluate(() => (window as any).__googleAsked.clientId),
  ).toBe("test.apps.googleusercontent.com");
});

for (const [sheet, line] of [
  ["cancelled", ""],
  ["failed", MESSAGES.vi["welcome.auth.googleFailed"]],
] as const)
  test(`a ${sheet} sheet stays on the form`, async ({ page }, info) => {
    await fakeEmailAuth(page);
    await asAndroid(page, sheet);
    await bootLikeThePage(page);
    await openLogIn(page, "vi");
    await page.locator("#auth-google").click();
    await expect
      .poll(() => page.evaluate(() => !!(window as any).__googleAsked))
      .toBe(true);
    await settle(page);
    await expect(page.locator("#auth-message")).toHaveText(line);
    await expect(page.locator("#auth-google")).toBeEnabled();
    await snap(page, info, `google-${sheet}`);
  });
