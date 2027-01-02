import { menuIcon } from "../menu-icons";
import { locale, LOCALES, t } from "../i18n";

/** The field's button, for who wires and measures it. */
export const LANGUAGE_FIELD_ID = "gate-language";

/** The language in use, by its own name. */
export const languageName = () => LOCALES.find((l) => l.id === locale())!.name;

/**
 * The front door's language field (owner, 1 Jan 2027: a new player chooses
 * the language as soon as the game opens, with the phone's own already in
 * the field): a globe, the language's own name and an arrow, so it is found
 * without reading the language on screen. It opens the list Settings opens
 * (settings/settings.ts, showLanguages).
 */
export function languageField(): string {
  const name = languageName();
  return `<button type="button" class="gate-language" id="${LANGUAGE_FIELD_ID}" aria-haspopup="dialog" aria-label="${t("front.language", { name })}">${menuIcon("language")}<span class="gate-language-name">${name}</span><svg class="gate-language-arrow" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" /></svg></button>`;
}
