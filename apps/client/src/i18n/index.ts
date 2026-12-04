/**
 * The game's languages (owner, 3 Dec 2026): English, Vietnamese, Spanish,
 * Simplified Chinese, Japanese and Korean, each written for its own players
 * (cute, funny, Gen Z, never rude: docs/localization.md).
 *
 * - `t("settings.title")` gives a line in the player's language. Every
 *   language has every line (TypeScript checks it: areas/<area>/, one
 *   folder per area of the game, en.ts and a file per language), and
 *   `{name}` in a line is filled from `params`.
 * - English is in the startup script; another language is its own script
 *   (locales/), loaded before the game starts for the player who picked it.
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
import type { Locale } from "./define";
import { ENGLISH, LOCALES, type MessageKey, type Messages } from "./lines";

export type { Locale } from "./define";
export {
  AREA_KEYS,
  ENGLISH,
  LOCALES,
  type MessageKey,
  type Messages,
} from "./lines";

/**
 * The other languages, each its own script (locales/*.ts), loaded only for
 * the player who picked it: six languages in the startup script made it
 * too big to keep offline (scripts/verify-pwa.mjs).
 */
const LOADERS: Readonly<
  Record<Exclude<Locale, "en">, () => Promise<{ default: Messages }>>
> = {
  vi: () => import("./locales/vi"),
  es: () => import("./locales/es"),
  "zh-Hans": () => import("./locales/zh-Hans"),
  ja: () => import("./locales/ja"),
  ko: () => import("./locales/ko"),
};

/** A language's lines; English when its script can't load (offline). */
export async function loadLines(id: Locale): Promise<Messages | null> {
  if (id === "en") return ENGLISH;
  try {
    return (await LOADERS[id]()).default;
  } catch {
    return null;
  }
}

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
let lines: Messages = ENGLISH;

/**
 * Loads the player's language: boot.ts waits for it before the game's
 * scripts run, since screens word their lines as they load. A language
 * that can't load (offline, a script missing) leaves this visit English.
 */
export async function languageReady(): Promise<void> {
  const loaded = await loadLines(current);
  if (loaded) lines = loaded;
  else current = "en";
  apply();
}

/**
 * Lines already at hand, used at once: the visual harness has every
 * language in its scripts (tests/visual/harness/languages.ts), so the game
 * starts there as main.ts did, with no wait.
 */
export function useLanguage(next: Messages) {
  lines = next;
  apply();
}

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
 * Switch language, for the next visits and, once its lines have loaded,
 * now. Settings' Language list then loads the game again, so every screen
 * shows it; `ea-locale-change` tells anything that wants to know sooner.
 */
export async function setLocale(value: Locale) {
  write(value);
  if (value === current) return;
  const next = await loadLines(value);
  if (!next) return;
  current = value;
  lines = next;
  apply();
  if (typeof document !== "undefined")
    document.dispatchEvent(new Event("ea-locale-change"));
}

/** A line in the player's language, its `{name}`s filled from `params`. */
export function t(
  key: MessageKey,
  params?: Readonly<Record<string, string | number>>,
): string {
  const line = lines[key] ?? ENGLISH[key];
  if (!params) return line;
  return line.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
}

/**
 * A line for game data named by id (a mission, a journey step, a quip):
 * the key's line where every language has it, else `fallback`, the
 * data's own English. For keys built at run time, which `t()` can't check;
 * the unit test still holds every area's keys in all six languages.
 */
export function translated(
  key: string,
  fallback: string,
  params?: Readonly<Record<string, string | number>>,
): string {
  return key in ENGLISH
    ? t(key as MessageKey, params)
    : params
      ? fallback.replace(/\{(\w+)\}/g, (whole, name: string) =>
          name in params ? String(params[name]) : whole,
        )
      : fallback;
}
