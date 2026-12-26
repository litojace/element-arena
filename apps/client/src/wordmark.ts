/**
 * The TUSSLETAILS wordmark (owner's pick, 8 Dec 2026): the one picture of
 * the game's name, on every screen that shows the name as a logo (the title
 * and sign-in screens, the loading curtain; index.html's boot screen links
 * the same file). The letters are outlines, built from the game's Anton by
 * scripts/wordmark/build.py, so the logo needs no font: it never shows a
 * fallback face or flashes while a font loads. In the game it has no ribbon;
 * the "CREATURE BATTLES" ribbon is for marketing art only (docs/wordmark.md).
 */

/** The full-weight logo, for widths from about 160 px. */
export const WORDMARK_SRC = "/assets/wordmark.svg";
/** A lighter outline and shallower extrude, so TUSSLE stays readable small. */
export const WORDMARK_SMALL_SRC = "/assets/wordmark-small.svg";

/**
 * The logo as an <img>, its alt the game's name, so the heading it sits in
 * still reads "TussleTails" to a screen reader.
 */
export function wordmark(
  options: { small?: boolean; className?: string } = {},
) {
  const src = options.small ? WORDMARK_SMALL_SRC : WORDMARK_SRC;
  const cls = ["wordmark", options.className].filter(Boolean).join(" ");
  return `<img class="${cls}" src="${src}" alt="TussleTails" width="545" height="358" decoding="async" draggable="false">`;
}
