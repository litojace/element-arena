import type { CapacitorConfig } from "@capacitor/cli";

/**
 * The iOS app for iPhone and iPad (docs/ios-app.md) and the Android app
 * (docs/android-app.md): the built client (dist) inside a native shell. The game itself still talks to the Render server and Supabase, so
 * the build needs VITE_SERVER_URL (see scripts/check-native-env.mjs).
 *
 * appId is the app's bundle ID on iOS and its package name on Android: it
 * must match the App ID in your Apple Developer account and App Store
 * Connect, and the app in Google Play Console. Neither can change after the
 * first upload.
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
    backgroundColor: "#0b1020",
  },
  android: {
    // Behind the game while it loads (MainActivity, styles.xml match it).
    backgroundColor: "#0b1020",
  },
  plugins: {
    SystemBars: {
      // Android: index.html's viewport is viewport-fit=cover, so the page
      // lays out edge to edge from the first frame, with no jump when the
      // insets arrive. iOS reads only `hidden` and `style` from here.
      initialViewportFitValueHint: "cover",
    },
  },
  // No `plugins.SystemBars.hidden`: besides the status bar (Info.plist and
  // native.ts already hide it), it auto-hides the home bar, and with the home
  // bar auto-hidden iOS drops ArenaViewController's edge-swipe deferral, so
  // one swipe from the bottom goes Home (docs/ios-app.md).
};

export default config;
