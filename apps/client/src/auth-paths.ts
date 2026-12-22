/**
 * The addresses an email or sign-in link comes back to (auth-redirect.ts).
 * Their own file, free of the game's words, because vite.config.ts reads
 * the old paths at build time.
 */
export type AuthReturn =
  | "email-confirmed"
  | "email-changed"
  | "reset-password"
  | "auth-callback";

/** Every `?auth=` the game answers. */
export const AUTH_RETURNS: readonly AuthReturn[] = [
  "email-confirmed",
  "email-changed",
  "reset-password",
  "auth-callback",
];

export const PATHS: Record<string, AuthReturn> = {
  "/email-confirmed": "email-confirmed",
  "/reset-password": "reset-password",
  "/auth/callback": "auth-callback",
};
/**
 * The old callback paths. The build copies the game page to each of them so a
 * static host serves it there with no rewrite rule (see vite.config.ts).
 */
export const LEGACY_AUTH_PATHS = Object.keys(PATHS);
