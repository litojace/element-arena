/**
 * The color the browser gives its own bars round the page (`theme-color`):
 * the dawn sky's top while it shows (the first loading screen, the front
 * door; index.html starts with it), ink over the game.
 */
export const TINT = { sky: "#a8bbe2", game: "#0b1020" } as const;

export function tintPage(shown: keyof typeof TINT) {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", TINT[shown]);
}
