/**
 * The purchases' settings on the Render web service (docs/founder-pack.md,
 * docs/coin-packs.md).
 * Nothing here is a secret's value: each reader returns null when its
 * settings are missing, and the routes then answer 503 with what is missing.
 */

/**
 * The server switch: the pack is on sale only when FOUNDER_PACK_ENABLED is
 * "on" (or "1", "true"). Off by default, so merging is safe before the store
 * products exist. Receipts of packs already bought are still honoured while
 * it is off (a player who paid always gets what they paid for).
 */
export const founderPackEnabled = (env = process.env) =>
  switchedOn(env.FOUNDER_PACK_ENABLED);
/** The coin packs' own switch, COIN_PACKS_ENABLED: the same rules. */
export const coinPacksEnabled = (env = process.env) =>
  switchedOn(env.COIN_PACKS_ENABLED);

const switchedOn = (setting: string | undefined) =>
  /^(on|1|true)$/i.test(setting?.trim() ?? "");

export interface AppleIapConfig {
  bundleId: string;
  /** App Store Connect › App Information › Apple ID (a number). */
  appAppleId: number | undefined;
  /** Apple's root certificates (DER), the trust anchors of signed data. */
  rootCAs: Buffer[];
}
/**
 * - APPLE_APP_BUNDLE_ID: already set for Sign in with Apple;
 * - APPLE_APP_APPLE_ID: the app's numeric Apple ID, required to check
 *   Production transactions;
 * - APPLE_ROOT_CAS: Apple Root CA - G3 (and any other Apple root), each
 *   certificate's .cer file in base64, comma-separated.
 */
export function appleIapConfig(env = process.env): AppleIapConfig | null {
  const bundleId = env.APPLE_APP_BUNDLE_ID?.trim();
  const rootCAs = (env.APPLE_ROOT_CAS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => Buffer.from(s, "base64"));
  const id = Number(env.APPLE_APP_APPLE_ID?.trim());
  if (!bundleId || !rootCAs.length) return null;
  return {
    bundleId,
    appAppleId: Number.isInteger(id) && id > 0 ? id : undefined,
    rootCAs,
  };
}

export interface GoogleIapConfig {
  packageName: string;
  clientEmail: string;
  privateKey: string;
}
/**
 * - GOOGLE_PLAY_PACKAGE_NAME: the Android app's package name;
 * - GOOGLE_PLAY_SERVICE_ACCOUNT: the service account's JSON key, as is or
 *   in base64 (only client_email and private_key are read).
 */
export function googleIapConfig(env = process.env): GoogleIapConfig | null {
  const packageName = env.GOOGLE_PLAY_PACKAGE_NAME?.trim();
  const raw = env.GOOGLE_PLAY_SERVICE_ACCOUNT?.trim();
  if (!packageName || !raw) return null;
  try {
    const text = raw.startsWith("{")
      ? raw
      : Buffer.from(raw, "base64").toString("utf8");
    const key = JSON.parse(text) as {
      client_email?: unknown;
      private_key?: unknown;
    };
    if (
      typeof key.client_email !== "string" ||
      typeof key.private_key !== "string"
    )
      return null;
    return {
      packageName,
      clientEmail: key.client_email,
      privateKey: key.private_key.replace(/\\n/g, "\n"),
    };
  } catch {
    console.warn("[iap] GOOGLE_PLAY_SERVICE_ACCOUNT is not a JSON key");
    return null;
  }
}
