import { keepAuthForm } from "../auth/form-kept";
import { setLocale, type Locale } from "../i18n";

/** The address without `?lang=`, which would win over the player's pick. */
export function withoutLang(href: string): string {
  const url = new URL(href);
  url.searchParams.delete("lang");
  return url.href;
}

/**
 * The player picked another language: the game loads again in it, since many
 * screens word their lines once, as their scripts load. The language's own
 * script is fetched first, so the new start has it at hand and never shows
 * the old one, and the sign-in form comes back as it was. False when it
 * can't be fetched: nothing changed.
 */
export async function changeLanguage(id: Locale): Promise<boolean> {
  if (!(await setLocale(id))) return false;
  keepAuthForm();
  history.replaceState(history.state, "", withoutLang(location.href));
  location.reload();
  return true;
}
