/** The finer letters of the high titles (themes/poster/title-fonts.css). */
const FAMILIES = ["Title Epic", "Title Legendary", "Title Mythic"];
/** A letter of each half the files come in: Latin and Vietnamese. */
const LETTERS = "AẮ";

/**
 * Loads them as the game starts, so the first title shown has its own
 * letters and no other font flashes in before them.
 */
export function loadTitleFonts() {
  if (typeof document === "undefined" || !document.fonts) return;
  for (const family of FAMILIES)
    document.fonts.load(`400 12px "${family}"`, LETTERS).catch((error) => {
      console.warn(`The letters of "${family}" did not load`, error);
    });
}
