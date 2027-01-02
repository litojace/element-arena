import type { CapacitorConfig } from "@capacitor/cli";

/**
 * The iOS app for iPhone and iPad (docs/ios-app.md): the built client (dist) inside a native
 * shell. The game itself still talks to the Render server and Supabase, so
 * the build needs VITE_SERVER_URL (see scripts/check-native-env.mjs).
 *
 * appId is the app's bundle ID: it must match the App ID in your Apple
 * Developer account and App Store Connect. Change it here before the first
 * upload if you registered another one; it can't change after release.
 */
const config: CapacitorConfig = {
  appId: "com.litojace.elementarena",
  appName: "TussleTails",
  webDir: "dist",
  ios: {
    // The page handles the notch and home bar itself (safe-area insets).
    contentInset: "never",
    // A game: no rubber-band scrolling of the whole page.
    scrollEnabled: false,
    // The dawn sky's middle color (index.html), until the page draws it.
    backgroundColor: "#f3d4cf",
  },
  // The Android app (docs/android-app.md). Its pages load from
  // https://localhost (Capacitor's default Android scheme), an origin the
  // game server accepts like capacitor://localhost.
  android: {
    backgroundColor: "#f3d4cf",
    // Every plugin but the store's: the Android app sells nothing until
    // Google Play Billing is set up for the Founder pack (owner first), so
    // Play Billing isn't even in the build (no BILLING permission).
    // tests/unit/android-app.test.ts keeps this list in step with
    // package.json.
    includePlugins: [
      "@capacitor/app",
      "@capacitor/device",
      "@capacitor/haptics",
      "@capacitor/status-bar",
    ],
  },
  // No `plugins.SystemBars.hidden`: besides the status bar (Info.plist and
  // native.ts already hide it), it auto-hides the home bar, and with the home
  // bar auto-hidden iOS drops ArenaViewController's edge-swipe deferral, so
  // one swipe from the bottom goes Home (docs/ios-app.md).
  plugins: {
    // The page draws beside the camera (viewport-fit=cover in index.html).
    // Said here, Android's web view has the whole screen from the first
    // frame, not only once the page has loaded. iOS doesn't read it.
    SystemBars: { initialViewportFitValueHint: "cover" },
    // The Founder pack (docs/founder-pack.md): a purchase is finished only
    // after the game server granted it, so none is lost if the app closes.
    NativePurchases: { autoFinishTransactions: false },
  },
};

export default config;
