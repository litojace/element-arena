/**
 * The iPhone app's version on the App Store, so an app that is behind can
 * offer the update (apps/client/src/app-outdated.ts): the owner wanted a
 * player who opens an old app to be told and taken to the App Store
 * (1 Dec 2026).
 *
 * Apple's public lookup (no key) answers with the version on sale. The
 * server asks, not the app: one request every few minutes for everyone,
 * and the app needs no new address in its Content-Security-Policy. Before
 * the game is on the App Store, the lookup finds nothing: no version.
 */

/** Element Arena's App Store id (App Store Connect, the app's URL). */
export const APP_STORE_ID = "6834571864";
/** Opens the game's page in the App Store app on an iPhone. */
export const APP_STORE_URL = `https://apps.apple.com/app/id${APP_STORE_ID}`;
const LOOKUP_URL = `https://itunes.apple.com/lookup?id=${APP_STORE_ID}&country=us`;

/** How long an answer is kept: a new version shows within this. */
const KEEP_MS = 15 * 60_000;
/** After a failed lookup, ask again this much sooner. */
const RETRY_MS = 2 * 60_000;
const TIMEOUT_MS = 5000;

/** The version in Apple's lookup answer, or null (none, or malformed). */
export function versionFromLookup(body: unknown): string | null {
  const results = (body as { results?: unknown } | null)?.results;
  if (!Array.isArray(results)) return null;
  const version = (results[0] as { version?: unknown } | undefined)?.version;
  return typeof version === "string" &&
    /^\d{1,4}(\.\d{1,4}){0,3}$/.test(version)
    ? version
    : null;
}

type Fetch = (url: string, init: RequestInit) => Promise<Response>;

/**
 * The App Store version, asked of Apple at most once per KEEP_MS (and once
 * at a time); null when there is none or Apple can't be reached.
 */
export function appStoreLookup(
  fetcher: Fetch = fetch,
  now: () => number = Date.now,
) {
  let kept: { version: string | null; until: number } | undefined;
  let asking: Promise<string | null> | undefined;
  return async (): Promise<string | null> => {
    if (kept && now() < kept.until) return kept.version;
    asking ??= (async () => {
      try {
        const res = await fetcher(LOOKUP_URL, {
          signal: AbortSignal.timeout(TIMEOUT_MS),
          headers: { accept: "application/json" },
        });
        if (!res.ok) throw new Error(`lookup ${res.status}`);
        const version = versionFromLookup(await res.json());
        kept = { version, until: now() + KEEP_MS };
        return version;
      } catch {
        // Keep the last answer we had, a little longer.
        const version = kept?.version ?? null;
        kept = { version, until: now() + RETRY_MS };
        return version;
      } finally {
        asking = undefined;
      }
    })();
    return asking;
  };
}
