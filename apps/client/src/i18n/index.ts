/**
 * The game's languages (owner, 3 Dec 2026): English, Vietnamese, Spanish,
 * Simplified Chinese, Japanese and Korean, each written for its own players
 * (cute, funny, Gen Z, never rude: docs/localization.md).
 *
 * - `t("settings.title")` gives a line in the player's language. Every
 *   language has every line (TypeScript checks it: messages/*.ts), and
 *   `{name}` in a line is filled from `params`.
 * - Lines are plain text, safe in HTML as they are
 *   (tests/unit/i18n.test.ts): escape a param that came from a player.
 * - `<html lang>` follows the language, so the browser picks the right
 *   Chinese, Japanese or Korean glyphs and fonts (themes/poster/fonts.css).
 * - Kept on this device (`ea-locale`), like Vibration and Reduce motion.
 *
 * While most screens are still English, the picker (Settings → Display →
 * Language) is offered only on a device that opened the game with
 * `?lang=vi` (or es, zh-Hans, ja, ko, en) once: the owner and reviewers can
 * read the translated screens, and players don't get a half-translated
 * game. `LANGUAGES_FOR_EVERYONE` turns it on for all, and the device's own
 * language then picks the first one (docs/localization.md, "Rollout").
 */
import { en, type MessageKey, type Messages } from "./messages/en";
import { es } from "./messages/es";
import { ja } from "./messages/ja";
import { ko } from "./messages/ko";
import { vi } from "./messages/vi";
import { zhHans } from "./messages/zh-Hans";

export type { MessageKey } from "./messages/en";

export type Locale = "en" | "vi" | "es" | "zh-Hans" | "ja" | "ko";

/** Each language, by its own name, in the picker's order. */
export const LOCALES: readonly { id: Locale; name: string }[] = [
  { id: "en", name: "English" },
  { id: "vi", name: "Tiếng Việt" },
  { id: "es", name: "Español" },
  { id: "zh-Hans", name: "简体中文" },
  { id: "ja", name: "日本語" },
  { id: "ko", name: "한국어" },
];

export const MESSAGES: Readonly<Record<Locale, Messages>> = {
  en,
  vi,
  es,
  "zh-Hans": zhHans,
  ja,
  ko,
};

/** Every player gets the picker, and the device's language at first. */
export const LANGUAGES_FOR_EVERYONE = false;

const KEY = "ea-locale";

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.some((l) => l.id === value);

/**
 * The supported language closest to the device's list (`navigator.languages`):
 * any Chinese but Traditional's scripts and regions picks Simplified.
 */
export function deviceLocale(
  wanted: readonly string[] = typeof navigator === "undefined"
    ? []
    : (navigator.languages ?? [navigator.language]),
): Locale {
  for (const tag of wanted) {
    const lower = tag.toLowerCase();
    const base = lower.split("-")[0];
    if (base === "zh") {
      if (/-(hant|tw|hk|mo)\b/.test(lower)) continue;
      return "zh-Hans";
    }
    const found = LOCALES.find((l) => l.id === base);
    if (found) return found.id;
  }
  return "en";
}

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
function write(value: Locale) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* Private mode: this visit only. */
  }
}

/** `?lang=xx` in the address: that language, kept, and the picker shown. */
function fromAddress(): Locale | null {
  if (typeof location === "undefined") return null;
  const asked = new URLSearchParams(location.search).get("lang");
  if (!isLocale(asked)) return null;
  write(asked);
  return asked;
}

function start(): Locale {
  const asked = fromAddress();
  if (asked) return asked;
  const kept = read();
  if (isLocale(kept)) return kept;
  return LANGUAGES_FOR_EVERYONE ? deviceLocale() : "en";
}

let current: Locale = start();

function apply() {
  if (typeof document === "undefined") return;
  document.documentElement.lang = current;
}
apply();

/** The player's language. */
export const locale = () => current;

/** Whether Settings offers the picker on this device (see above). */
export const languagePickerOffered = () =>
  LANGUAGES_FOR_EVERYONE || read() !== null;

/**
 * Switch language, now and for the next visits. Screens that are open
 * redraw on `ea-locale-change` (Settings does).
 */
export function setLocale(value: Locale) {
  write(value);
  if (value === current) return;
  current = value;
  apply();
  if (typeof document !== "undefined")
    document.dispatchEvent(new Event("ea-locale-change"));
}

/** A line in the player's language, its `{name}`s filled from `params`. */
export function t(
  key: MessageKey,
  params?: Readonly<Record<string, string | number>>,
): string {
  const line = MESSAGES[current][key] ?? en[key];
  if (!params) return line;
  return line.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
}
