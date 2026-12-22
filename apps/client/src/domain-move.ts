/**
 * The game moves to its own domain (docs/domain-move.md): from
 * parena.litojace.com to play.elementarenausa.com (25 Nov 2026), then to
 * play.tussletails.com with the TussleTails name (3 Dec 2026). The old
 * address keeps serving the same build, and VITE_SITE_URL names the new one.
 *
 * Opening the old address sends the player to the new one at once, with the
 * same path and query (`?room=` invites, `?auth=` returns), and carries
 * their sign-in along. A new domain can't read the old one's cookie, so
 * without this every web player would sign in again, and a guest would lose
 * their account.
 *
 * Only the session's refresh token travels, in the URL's fragment (browsers
 * never send it to a server). The new address takes it out of the address
 * bar before anything else runs, then swaps it at Supabase for a session of
 * its own (accounts.ts). The old address forgets its copy without signing
 * out: Supabase ends the whole session if a refresh token is reused after it
 * was swapped, so keeping the copy could later sign the player out on both
 * addresses.
 */

/** Addresses the game used to live at. */
export const OLD_HOSTS: readonly string[] = [
  "parena.litojace.com",
  "play.elementarenausa.com",
];
const TOKEN_PARAM = "ea_refresh";
/** Carried with the token: the player's "Remember me". */
const REMEMBER_PARAM = "ea_remember";

/** The game's address (VITE_SITE_URL) when this page is on an old one. */
export function newAddress(
  host: string,
  site: string | undefined,
): string | null {
  if (!site || !OLD_HOSTS.includes(host)) return null;
  try {
    const url = new URL(site);
    return url.protocol === "https:" && url.host !== host ? url.origin : null;
  } catch {
    return null;
  }
}

/** The stored session's refresh token, or null when there is none to carry. */
export function keptRefreshToken(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as { refresh_token?: unknown } | null;
    return s && typeof s.refresh_token === "string" && s.refresh_token
      ? s.refresh_token
      : null;
  } catch {
    return null;
  }
}

/** Does this fragment already hold a sign-in result (an email link's tokens, or its error)? */
export function hasAuthResult(hash: string) {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  return (
    p.has("access_token") ||
    p.has("error") ||
    p.has("error_code") ||
    p.has("error_description")
  );
}

/**
 * Where the old address sends this page, and whether it then forgets the
 * stored session (it does whenever the session travels or an email link
 * replaces it).
 */
export function moveTo(m: {
  /** The new address's origin (newAddress). */
  origin: string;
  /** This page's address (location.href). */
  href: string;
  /** The stored session's raw JSON, if any. */
  kept: string | null;
  remembered: boolean;
}): { url: string; forget: boolean } {
  const here = new URL(m.href);
  const to = `${m.origin}${here.pathname}${here.search}`;
  // An email link that still lands here: its result travels as it is, and
  // replaces whoever was signed in on this device.
  if (hasAuthResult(here.hash))
    return { url: `${to}${here.hash}`, forget: true };
  const token = keptRefreshToken(m.kept);
  if (!token) return { url: `${to}${here.hash}`, forget: false };
  const p = new URLSearchParams({ [TOKEN_PARAM]: token });
  if (m.remembered) p.set(REMEMBER_PARAM, "1");
  return { url: `${to}#${p}`, forget: true };
}

/** On the new address: a session carried from the old one, if this page brought one. */
export function carriedSession(
  hash: string,
): { refreshToken: string; remember: boolean } | null {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const refreshToken = p.get(TOKEN_PARAM);
  return refreshToken
    ? { refreshToken, remember: p.get(REMEMBER_PARAM) === "1" }
    : null;
}
