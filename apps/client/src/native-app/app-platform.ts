/**
 * What each build of the game offers, by where it runs: native.ts
 * nativePlatform() gives "ios" or "android" inside the apps and undefined in
 * a browser. Pure, so the rules are tested without a phone
 * (tests/unit/android-app.test.ts).
 */
export type AppPlatform = string | undefined;

/**
 * Only the iPhone app sells the Founder pack (StoreKit, docs/founder-pack.md).
 * The Android app sells nothing until Google Play Billing is set up for it,
 * which needs the owner first (docs/android-app.md, "Purchases"); its build
 * leaves the store plugin out (capacitor.config.ts, android.includePlugins).
 * The website and the PWA never sell.
 */
export const storeSellsHere = (platform: AppPlatform) => platform === "ios";

/**
 * Sign in with Apple: Apple's web page on the website, Apple's own sheet in
 * the iPhone app. Not in the Android app: it has no Apple sheet, and the web
 * page's redirect lands on the website in the browser, not back in the app
 * (docs/android-app.md, "Signing in").
 */
export const appleSignInHere = (platform: AppPlatform) =>
  platform !== "android";

/**
 * Sign in with Google: only in the Android app, in the place of Apple's
 * button, and only once Google's client ID is set (docs/accounts-setup.md).
 * The iPhone app keeps Apple's alone (App Review Guideline 4.8).
 */
export const googleSignInHere = (platform: AppPlatform, clientId: string) =>
  platform === "android" && clientId !== "";
