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
 * Every player gets the picker (owner, 4 Dec 2026): Settings → Display →
 * Language, and the field on the title and sign-in screens
 * (language/field.ts), before signing in.
 * The first visit follows the device's own language; `?lang=vi` (or es,
 * zh-Hans, ja, ko, en) picks one and keeps it (docs/localization.md,
 * "Rollout").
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

/** `?lang=xx` in the address: that language, kept. */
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
  return deviceLocale();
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

/**
 * Switch language, once its lines have loaded: now and for the next visits.
 * False, and nothing changed or kept, when they can't load (offline). The
 * game then loads again (language/change.ts), so every screen shows it;
 * `ea-locale-change` tells anything that wants to know sooner.
 */
export async function setLocale(value: Locale): Promise<boolean> {
  const next = value === current ? lines : await loadLines(value);
  if (!next) return false;
  write(value);
  if (value === current) return true;
  current = value;
  lines = next;
  apply();
  if (typeof document !== "undefined")
    document.dispatchEvent(new Event("ea-locale-change"));
  return true;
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
