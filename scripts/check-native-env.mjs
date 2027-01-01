// Checks the settings an app is built with, before `npm run ios:build`
// (docs/ios-app.md) or `npm run android:build` (docs/android-app.md):
//
//   node scripts/check-native-env.mjs          (the iPhone app)
//   node scripts/check-native-env.mjs android  (the Android app)
//
// The app's pages load from inside the app (capacitor://localhost on
// iPhone, https://localhost on Android), so unlike the website it can't
// reach the game server or Supabase by relative address: it needs their
// full https URLs.
//
// Settings come from the environment, or from apps/client/.env.ios (or
// .env.android, or their .local), which Vite reads in that mode. Those files
// are ignored by git: never commit keys.
import { loadEnv } from "vite";
import { fileURLToPath } from "node:url";

const platform = process.argv[2] ?? "ios";
const APPS = {
  ios: { name: "The iPhone app", doc: "docs/ios-app.md" },
  android: { name: "The Android app", doc: "docs/android-app.md" },
};
const app = APPS[platform];
if (!app) {
  console.error(
    `Unknown app "${platform}": use ${Object.keys(APPS).join(" or ")}.`,
  );
  process.exit(1);
}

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
// The iPhone app's only social sign-in is Apple's own sheet. The Android
// app's is Google's (apps/client/src/native-app/app-platform.ts), and its
// button stays hidden until VITE_GOOGLE_CLIENT_ID is set, so it isn't asked for.
if (platform === "ios" && env.VITE_APPLE_SIGN_IN !== "on")
  problems.push(
    "VITE_APPLE_SIGN_IN must be \"on\": the app's only social sign-in is Apple's.",
  );

if (problems.length) {
  console.error(
    `${app.name} can't be built yet:\n- ${problems.join("\n- ")}\n\nPut them in apps/client/.env.${platform} (see ${app.doc}).`,
  );
  process.exit(1);
}
console.log(
  `${app.name}'s settings look right (server ${env.VITE_SERVER_URL}).`,
);
