import { expect, type Locator, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";

/** The Terms page is published (apps/client/src/legal/terms-page.ts). */
export const publishTerms = (page: Page) =>
  page.addInitScript(() => {
    (window as any).__terms = true;
  });

/**
 * Where something is sold for money: it says what a purchase is, whole and
 * on the screen, with a link to the terms.
 */
export async function expectLicense(shelf: Locator, lang: Locale) {
  const line = shelf.locator(".license-line");
  await expect(line).toContainText(MESSAGES[lang]["shop.license"]);
  const link = line.getByRole("link", {
    name: MESSAGES[lang]["front.terms.name"],
  });
  await expect(link).toHaveAttribute("href", /\/terms\.html$/);
  await expect(link).toHaveAttribute("target", "_blank");
}
