// Poster's fonts for the picture generators (Instagram, TikTok): Anton and
// Archivo in two halves each, as the game loads them
// (themes/poster/fonts.css). Without the Vietnamese half, Đ, ồ, ộ fall
// back to another font (the 20-heritage post, 8 Dec): docs/ui-themes.md,
// "Fonts: no fallback".
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const url = (p) => "file://" + path.join(ROOT, p);

const VIETNAMESE =
  "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB";
const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

/** The @font-face rules for Anton and Archivo, read from the repo's files. */
export const POSTER_FONTS = `
@font-face { font-family: Anton; font-weight: 400; src: url(${url("apps/client/src/themes/poster/fonts/anton-vietnamese-400-normal.woff2")}); unicode-range: ${VIETNAMESE}; }
@font-face { font-family: Anton; font-weight: 400; src: url(${url("apps/client/public/assets/fonts/anton-latin-400-normal.woff2")}); unicode-range: ${LATIN}; }
@font-face { font-family: Archivo; font-weight: 100 900; src: url(${url("apps/client/src/themes/poster/fonts/archivo-vietnamese-wght-normal.woff2")}); unicode-range: ${VIETNAMESE}; }
@font-face { font-family: Archivo; font-weight: 100 900; src: url(${url("apps/client/public/assets/fonts/archivo-latin-wght-normal.woff2")}); unicode-range: ${LATIN}; }
`;
