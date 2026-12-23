/**
 * Poster's faces for words drawn on a canvas (the Plaza's signs and its
 * board, the battle's floating numbers and words): the same stacks the
 * page's words use, `--font-body` and `--font-display` from
 * themes/poster/fonts.css, so each language gets its own (Archivo with its
 * Vietnamese half; Anton, or Oswald for Vietnamese; the phone's CJK fonts
 * for Chinese, Japanese and Korean). A canvas has no fallback of its own
 * past these: docs/ui-themes.md, "Fonts: no fallback" (owner, 8 Dec).
 * Read when first drawn, once the theme is on the page; the language never
 * changes without the game loading again.
 */
const stacks = new Map<string, string>();

function stack(name: string, fallback: string) {
  let s = stacks.get(name);
  if (s) return s;
  s =
    (typeof getComputedStyle === "function" &&
      typeof document !== "undefined" &&
      getComputedStyle(document.documentElement)
        .getPropertyValue(name)
        .trim()) ||
    "";
  // Cached only once the theme has set it: an early read keeps asking.
  if (s) stacks.set(name, s);
  return s || fallback;
}

/** Poster's text face (Archivo), for a canvas `font` or Phaser's
 * `fontFamily`. */
export function canvasBody() {
  return stack("--font-body", '"Archivo", system-ui, sans-serif');
}

/** Poster's display face (Anton; Oswald in Vietnamese), for a sign's
 * capitals. Anton has one weight: ask it at 400, never 800, or the canvas
 * thickens it by hand. */
export function canvasDisplay() {
  return stack("--font-display", '"Anton", "Arial Narrow", sans-serif');
}
