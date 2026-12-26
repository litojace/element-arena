/**
 * The page's language with other words for some story lines: how a spec tries
 * the longest ones any chapter has, before that chapter is in the game.
 */
import { locale, useLanguage } from "../../../apps/client/src/i18n";
import { MESSAGES } from "../../../apps/client/src/i18n/all";

/** Each key of `lines` says its line; the rest of the language stays. */
export function sayLines(lines: Readonly<Record<string, string>>) {
  useLanguage({ ...MESSAGES[locale()], ...lines });
}

/** Every stage's reason (story/stage-why.ts) says `line`; `lines` too. */
export function sayWhy(line: string, lines: Readonly<Record<string, string>>) {
  const reasons = Object.keys(MESSAGES[locale()])
    .filter((key) => key.startsWith("story.why."))
    .map((key) => [key, line]);
  sayLines({ ...Object.fromEntries(reasons), ...lines });
}
