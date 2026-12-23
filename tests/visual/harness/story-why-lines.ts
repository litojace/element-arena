/**
 * The page's language, with every story stage's reason
 * (story/stage-why.ts) saying `line`: how a spec tries the longest one.
 */
import { locale, useLanguage } from "../../../apps/client/src/i18n";
import { MESSAGES } from "../../../apps/client/src/i18n/all";

export function sayWhy(line: string) {
  const own = MESSAGES[locale()];
  const said = Object.keys(own)
    .filter((key) => key.startsWith("story.why."))
    .map((key) => [key, line]);
  useLanguage({ ...own, ...Object.fromEntries(said) });
}
