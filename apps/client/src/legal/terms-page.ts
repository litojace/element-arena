import { TERMS_VERSION } from "../../../../packages/shared/src/terms";
import { t } from "../i18n";
import { esc } from "../ui/components";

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

/**
 * Said where a player can buy something for money (a guest can't yet): it's a license, with the way to
 * the terms (California's AB 2426 asks for it before each purchase).
 */
export function licenseLine() {
  const url = termsUrl();
  const link = url
    ? ` <a href="${esc(url)}" target="_blank" rel="noopener">${esc(t("front.terms.name"))}</a>`
    : "";
  return `<p class="ui-note license-line">${esc(t("shop.license"))}${link}</p>`;
}
