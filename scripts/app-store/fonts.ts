/**
 * The store pictures' type (the App Store screenshots and app previews):
 * Poster's fonts embedded as @font-face rules, each in both halves, Latin
 * and Vietnamese, with Poster's unicode ranges (themes/poster/fonts.css;
 * docs/ui-themes.md, "Fonts: no fallback").
 */
import { readFileSync } from "node:fs";

const b64 = (path: string) => readFileSync(path).toString("base64");
// Each font in both halves, Latin and Vietnamese, with Poster's unicode
// ranges (themes/poster/fonts.css; docs/ui-themes.md, "Fonts: no fallback").
const ANTON = b64(
  "apps/client/public/assets/fonts/anton-latin-400-normal.woff2",
);
const ANTON_VI = b64(
  "apps/client/src/themes/poster/fonts/anton-vietnamese-400-normal.woff2",
);
const ARCHIVO = b64(
  "apps/client/public/assets/fonts/archivo-latin-wght-normal.woff2",
);
const ARCHIVO_VI = b64(
  "apps/client/src/themes/poster/fonts/archivo-vietnamese-wght-normal.woff2",
);
// Barlow only for the wordmark's tagline (the logo, owner-approved in
// #1077: wordmark.svg); every other word on a frame is Poster's.
const BARLOW = b64(
  "apps/client/public/assets/fonts/barlow-condensed-latin-800-normal.woff2",
);
const BARLOW_VI = b64(
  "apps/client/public/assets/fonts/barlow-condensed-vietnamese-800-normal.woff2",
);
const LATIN_RANGE =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const VI_RANGE =
  "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB";

/** The @font-face rules for Anton, Archivo and Barlow, Latin and Vietnamese. */
export const FONT_FACES = `
    @font-face { font-family: Anton; src: url(data:font/woff2;base64,${ANTON}) format("woff2"); unicode-range: ${LATIN_RANGE}; }
    @font-face { font-family: Anton; src: url(data:font/woff2;base64,${ANTON_VI}) format("woff2"); unicode-range: ${VI_RANGE}; }
    @font-face { font-family: Archivo; font-weight: 100 900; src: url(data:font/woff2;base64,${ARCHIVO}) format("woff2"); unicode-range: ${LATIN_RANGE}; }
    @font-face { font-family: Archivo; font-weight: 100 900; src: url(data:font/woff2;base64,${ARCHIVO_VI}) format("woff2"); unicode-range: ${VI_RANGE}; }
    @font-face { font-family: Barlow; font-weight: 800; src: url(data:font/woff2;base64,${BARLOW}) format("woff2"); unicode-range: ${LATIN_RANGE}; }
    @font-face { font-family: Barlow; font-weight: 800; src: url(data:font/woff2;base64,${BARLOW_VI}) format("woff2"); unicode-range: ${VI_RANGE}; }
`;
