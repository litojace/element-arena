// Checks the settings the iPhone app (docs/ios-app.md) or the Android app
// (docs/android-app.md) is built with, before `npm run ios:build` or
// `npm run android:build` builds it:
//
//   node scripts/check-native-env.mjs [ios|android]
//
// The app's pages load from inside the app (capacitor://localhost,
// https://localhost on Android), so unlike the website it can't reach the
// game server or Supabase by relative address: it needs their full https
// URLs.
//
// Settings come from the environment, or from apps/client/.env.ios (or
// .env.ios.local; .env.android on Android), which Vite reads in that mode.
// Those files are ignored by git: never commit keys.
import { loadEnv } from "vite";
import { fileURLToPath } from "node:url";

const platform = process.argv[2] ?? "ios";
if (platform !== "ios" && platform !== "android") {
  console.error(`Unknown platform "${platform}": use ios or android.`);
  process.exit(1);
}
const appName = platform === "ios" ? "The iPhone app" : "The Android app";
const clientDir = fileURLToPath(new URL("../apps/client/", import.meta.url));
const env = { ...loadEnv(platform, clientDir, "VITE_"), ...process.env };
const problems = [];
const https = (name) => {
  const value = env[name];
  if (!value) problems.push(`${name} is missing.`);
  else if (!/^https:\/\/[^/]+/.test(value))
    problems.push(
      `${name} must be a full https:// address (it is "${value}").`,
    );
};
https("VITE_SERVER_URL");
https("VITE_SUPABASE_URL");
https("VITE_SITE_URL");
if (!env.VITE_SUPABASE_ANON_KEY)
  problems.push("VITE_SUPABASE_ANON_KEY is missing.");
// Apple's sign-in sheet is the iPhone app's only social sign-in; the
// Android app has none (native.ts), so the flag doesn't matter there.
if (platform === "ios" && env.VITE_APPLE_SIGN_IN !== "on")
  problems.push(
    "VITE_APPLE_SIGN_IN must be \"on\": the app's only social sign-in is Apple's.",
  );

if (problems.length) {
  console.error(
    `${appName} can't be built yet:\n- ${problems.join("\n- ")}\n\nPut them in apps/client/.env.${platform} (see docs/${platform}-app.md).`,
  );
  process.exit(1);
}
console.log(
  `${appName}'s settings look right (server ${env.VITE_SERVER_URL}).`,
);
