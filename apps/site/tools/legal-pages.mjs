// The Support, Privacy and Terms pages on the website
// (tussletails.com/support/, /privacy/ and /terms/), made from the game's own
// pages so there is one text to keep: the ones in apps/client/public stay the
// source
// (the app and the store listings link to them on play.tussletails.com).
//
//   node apps/site/tools/legal-pages.mjs
//
// Writes <page>/index.html and legal.css, copies a font they use that the
// website doesn't have yet, and scripts/legal-name.mjs, which puts the name on
// the pages when Render builds the website (it builds from apps/site alone). tests/unit/site.test.ts
// fails when the website's copies no longer match their source.
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const game = path.resolve(site, "../client/public");
const GAME = "https://play.tussletails.com/";

/** The website's copy of one of the game's pages. */
export function sitePage(html) {
  return (
    html
      // The game's "/" (Play, back to the game) is the game's address here...
      .replaceAll('href="/"', `href="${GAME}"`)
      // ...and the logo and Home mean this site's own front page.
      .replaceAll('href="https://tussletails.com/"', 'href="/"')
      .replace(
        '<a class="brand" href="' + GAME + '">',
        '<a class="brand" href="/">',
      )
      .replaceAll(
        /href="\/(support|privacy|terms)\.html(#[^"]*)?"/g,
        'href="/$1/$2"',
      )
      .replaceAll("/icons/arena-192.png", "/icon-192.png")
      .replaceAll("/icons/apple-touch-icon.png", "/apple-touch-icon.png")
      // The website counts its page views (visit.js); the game's copies don't.
      // Its backdrop (backdrop.js, docs/website.md "The backdrop") is the
      // website's too: the element glyphs in the margins, clear of the text.
      .replace(
        "</head>",
        '  <link rel="stylesheet" href="/backdrop.css" />\n    <script src="/backdrop.js" defer></script>\n    <script src="/config.js" defer></script>\n    <script src="/visit.js" defer></script>\n  </head>',
      )
  );
}
/** The website's copy of the pages' stylesheet: the same, with this site's paths. */
export function siteCss(css) {
  return css
    .replaceAll("/assets/fonts/", "/fonts/")
    .replaceAll(
      "/assets/backgrounds/elemental-horizon-small.webp",
      "/img/elemental-horizon-small.webp",
    );
}

export const PAGES = ["support", "privacy", "terms"];

/** The step that fills the name in, and its copy for the website's build. */
export const LEGAL_NAME_SOURCE = path.resolve(
  site,
  "../../scripts/legal-name.mjs",
);
export const LEGAL_NAME_COPY = path.join(site, "tools/legal-name.mjs");

function write() {
  copyFileSync(LEGAL_NAME_SOURCE, LEGAL_NAME_COPY);
  for (const name of PAGES) {
    const html = readFileSync(path.join(game, `${name}.html`), "utf8");
    mkdirSync(path.join(site, name), { recursive: true });
    writeFileSync(path.join(site, name, "index.html"), sitePage(html));
  }
  writeFileSync(
    path.join(site, "legal.css"),
    siteCss(readFileSync(path.join(game, "legal.css"), "utf8")),
  );
  // What the stylesheet loads that the website doesn't have yet.
  const css = readFileSync(path.join(site, "legal.css"), "utf8");
  for (const [, file] of css.matchAll(/url\("\/fonts\/([^"]+)"\)/g))
    if (!existsSync(path.join(site, "fonts", file)))
      copyFileSync(
        path.join(game, "assets/fonts", file),
        path.join(site, "fonts", file),
      );
  console.log(`wrote /${PAGES.join("/, /")}/, legal.css and legal-name.mjs`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) write();
