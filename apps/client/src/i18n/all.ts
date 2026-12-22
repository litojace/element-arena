/**
 * Every language's lines at once, for tests and tools only: the game loads
 * English with its startup script and another language when a player picks
 * it (index.ts). Never import this from the game's own code.
 */
import { ENGLISH, type Messages } from "./lines";
import type { Locale } from "./define";
import es from "./locales/es";
import ja from "./locales/ja";
import ko from "./locales/ko";
import vi from "./locales/vi";
import zhHans from "./locales/zh-Hans";

export type { Locale } from "./define";
export { AREA_KEYS, LOCALES, type MessageKey } from "./lines";

export const MESSAGES: Readonly<Record<Locale, Messages>> = {
  en: ENGLISH,
  vi,
  es,
  "zh-Hans": zhHans,
  ja,
  ko,
};
