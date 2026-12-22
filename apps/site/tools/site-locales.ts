// The website's languages, as the game's (apps/client/src/i18n/define.ts):
// English is the page itself (index.html); each other has its own folder.
export const SITE_LOCALES = ["vi", "es", "zh-Hans", "ja", "ko"] as const;
export type SiteLocale = (typeof SITE_LOCALES)[number];

/** Each language's own name, as the switcher lists it. */
export const LANGUAGE_NAMES: Record<"en" | SiteLocale, string> = {
  en: "English",
  vi: "Tiếng Việt",
  es: "Español",
  "zh-Hans": "简体中文",
  ja: "日本語",
  ko: "한국어",
};

/** Words that stay as they are in every language: names (the game's, Apple's
 * and Google's), addresses, and the legal line (CLAUDE.md: legal wording
 * stays in English). */
export const KEEP_ENGLISH = new Set([
  "TussleTails",
  "TussleTails: Creature Battles",
  "iPhone",
  "Instagram",
  "privacy@tussletails.com",
  "© 2026 TussleTails. All creatures, art and names are original to the game.",
  "English",
  "Tiếng Việt",
  "Español",
  "简体中文",
  "日本語",
  "한국어",
]);
