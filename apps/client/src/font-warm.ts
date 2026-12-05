/**
 * Every downloaded font the game draws with, loaded behind the loading
 * screen (warmLobby in accounts.ts; owner, 5 Dec: the game is light, load
 * what a tap would wait for). A face downloads only when text first asks
 * for it, so a screen in a weight the Lobby doesn't use (the Plaza's Barlow
 * Condensed and DM Sans) drew its words in a fallback font for a moment,
 * then swapped them (font-display: swap). About 240 KB for all of them;
 * the service worker installs the files (vite.config.ts), so after the
 * first start this only reads them from the phone.
 *
 * Only the faces for the player's letters: the sample text picks each
 * family's subsets by their unicode-range (Vietnamese adds its own files
 * and Poster's Vietnamese headings, themes/poster/fonts.css). Chinese,
 * Japanese and Korean use the phone's own fonts (local()), nothing to load.
 */
const FACES = [
  '400 1em "Anton"',
  '400 1em "Archivo"', // one variable file for every weight
  '600 1em "Barlow Condensed"',
  '700 1em "Barlow Condensed"',
  '800 1em "Barlow Condensed"',
  '400 1em "DM Sans"',
  '500 1em "DM Sans"',
  '600 1em "DM Sans"',
  '700 1em "DM Sans"',
];

export function warmFonts(): Promise<unknown> {
  if (!document.fonts?.load) return Promise.resolve();
  const vi = document.documentElement.lang.startsWith("vi");
  const faces = vi ? [...FACES, '700 1em "Poster VI Display"'] : FACES;
  return Promise.allSettled(
    faces.map((face) => document.fonts.load(face, vi ? "Aa ặ" : "Aa")),
  );
}
