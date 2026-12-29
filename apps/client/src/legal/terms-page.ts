import { TERMS_VERSION } from "../../../../packages/shared/src/terms";

/**
 * The Terms page on the website (as PRIVACY_URL in native.ts: the app's own
 * pages can't open it), or null while it isn't published. A visual test
 * publishes one with window.__terms.
 */
export function termsUrl() {
  const fake =
    import.meta.env.DEV && (globalThis as { __terms?: boolean }).__terms;
  if (!TERMS_VERSION && !fake) return null;
  return `${(import.meta.env.VITE_SITE_URL || "").replace(/\/+$/, "")}/terms.html`;
}
