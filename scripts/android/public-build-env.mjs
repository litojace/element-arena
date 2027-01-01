// The public settings the Android app is built with on CI
// (.github/workflows/android.yml, docs/android-app.md "Building on CI").
//
//   node scripts/android/public-build-env.mjs >> "$GITHUB_ENV"
//
// Prints VITE_SERVER_URL, VITE_SITE_URL, VITE_SUPABASE_URL and
// VITE_SUPABASE_ANON_KEY as NAME=value lines. Each comes from the
// environment (the repository's Actions variables) when set, else:
// - the addresses are the production ones the website already uses
//   (apps/client/security-headers.json, docs/static-frontend.md);
// - the Supabase key is the publishable key the live website hands every
//   visitor (Supabase made it to be public), read from the site's scripts
//   and checked with Supabase before use. Never a secret key: a build with
//   one would hand it to anyone who unpacks the app.
// VITE_GOOGLE_CLIENT_ID (Google sign-in's Web client ID, public too) has no
// default: until the repository variable is set, the app has no Google
// button (docs/accounts-setup.md, "Google sign-in").
// Exits non-zero, saying what failed, when the key can't be found, Supabase
// refuses it, or the client ID isn't one.

const DEFAULTS = {
  VITE_SERVER_URL: "https://element-arena-np34.onrender.com",
  VITE_SITE_URL: "https://play.tussletails.com",
  VITE_SUPABASE_URL: "https://zrmbdtvuriiikvwcvqfj.supabase.co",
};
const GOOGLE_CLIENT = /^[\w-]+\.apps\.googleusercontent\.com$/;
const PUBLISHABLE = /sb_publishable_[A-Za-z0-9_-]+/g;

const env = Object.fromEntries(
  Object.entries(DEFAULTS).map(([name, fallback]) => [
    name,
    (process.env[name] || fallback).replace(/\/+$/, ""),
  ]),
);

async function text(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
}

/** The one publishable key in the live site's scripts. */
async function siteKey(site) {
  const page = await text(`${site}/`);
  const scripts = [
    ...new Set(
      [...page.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map(
        ([, path]) => path,
      ),
    ),
  ];
  if (!scripts.length) throw new Error(`no scripts found on ${site}/`);
  const keys = new Set();
  for (const path of scripts)
    for (const [key] of (await text(site + path)).matchAll(PUBLISHABLE))
      keys.add(key);
  if (keys.size !== 1)
    throw new Error(
      `expected one publishable key in ${scripts.length} scripts on ${site}, found ${keys.size}`,
    );
  return [...keys][0];
}

/** Supabase answers its public auth settings only for a key of the project. */
async function checkKey(supabase, key) {
  const res = await fetch(`${supabase}/auth/v1/settings`, {
    headers: { apikey: key },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok)
    throw new Error(`${supabase} refused the key (status ${res.status})`);
}

try {
  const key =
    process.env.VITE_SUPABASE_ANON_KEY || (await siteKey(env.VITE_SITE_URL));
  if (/^sb_secret_/.test(key) || /service_role/.test(key))
    throw new Error("VITE_SUPABASE_ANON_KEY is a secret key, not a public one");
  await checkKey(env.VITE_SUPABASE_URL, key);
  const google = (process.env.VITE_GOOGLE_CLIENT_ID || "").trim();
  if (google && !GOOGLE_CLIENT.test(google))
    throw new Error(
      "VITE_GOOGLE_CLIENT_ID must end in .apps.googleusercontent.com",
    );
  for (const [name, value] of Object.entries(env))
    console.log(`${name}=${value}`);
  console.log(`VITE_SUPABASE_ANON_KEY=${key}`);
  if (google) console.log(`VITE_GOOGLE_CLIENT_ID=${google}`);
} catch (error) {
  console.error(
    `The Android build's public settings: ${error instanceof Error ? error.message : error}. Check the repository variables (docs/android-app.md).`,
  );
  process.exit(1);
}
