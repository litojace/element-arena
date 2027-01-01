/** The words that say a comic, its next page, or the film is on its way: shown only
 *  once the wait is one, faded in by its class `is-shown`. */
import { t } from "../../i18n";

/** What is on its way. */
export type Coming = "comic" | "film";
const WORDS = {
  comic: "storymap.comic.opening",
  film: "storymap.film.opening",
} as const;

/** What was got ready ahead shows before this: no sign then. */
export const SIGN_AFTER_MS = 300;

/** Say it in `sign` after a moment; returns how to take it back. */
export function comingSign(
  sign: HTMLElement,
  coming: Coming = "comic",
): () => void {
  const timer = setTimeout(() => {
    sign.textContent = t(WORDS[coming]);
    sign.classList.add("is-shown");
  }, SIGN_AFTER_MS);
  return () => {
    clearTimeout(timer);
    sign.classList.remove("is-shown");
    sign.textContent = "";
  };
}
