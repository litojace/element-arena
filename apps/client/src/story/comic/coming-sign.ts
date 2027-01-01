/** The words that say a comic, or its next page, is on its way: shown only
 *  once the wait is one, faded in by its class `is-shown`. */
import { t } from "../../i18n";

/** What was got ready ahead shows before this: no sign then. */
export const SIGN_AFTER_MS = 300;

/** Say it in `sign` after a moment; returns how to take it back. */
export function comingSign(sign: HTMLElement): () => void {
  const timer = setTimeout(() => {
    sign.textContent = t("storymap.comic.opening");
    sign.classList.add("is-shown");
  }, SIGN_AFTER_MS);
  return () => {
    clearTimeout(timer);
    sign.classList.remove("is-shown");
    sign.textContent = "";
  };
}
