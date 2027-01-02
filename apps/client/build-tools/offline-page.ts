import { readFileSync } from "node:fs";
import type { Plugin, Rollup } from "vite";

/**
 * offline.html, what the service worker (src/sw.ts) shows when the game is
 * opened with no network: the boot screen's own failed page, built from
 * index.html, so it has the same sky, name, words and button without a
 * second copy of any of them. It runs no script: nothing on it moves.
 */
const WORDS = {
  title: "TussleTails · Offline",
  heading: "Your arena will be here",
  text: "You're offline. Signing in and live matches need the internet. Reconnect, then come on back.",
  again: "Try again",
};

/** The one match of `pattern` in index.html, or the build stops. */
function piece(index: string, name: string, pattern: RegExp) {
  const found = index.match(pattern)?.[0];
  if (!found) throw new Error(`offline-page: index.html has no ${name}`);
  return found;
}

/**
 * The page. `pictureUrl` gives a sky picture's address in the build; the
 * service worker keeps those pictures from the last start, and where it has
 * none the sky's own colors stand alone.
 */
export function offlinePage(
  index: string,
  pictureUrl: (source: string) => string,
) {
  const style = piece(index, "style", /<style[^>]*>[\s\S]*?<\/style>/);
  const sky = piece(
    index,
    "dawn sky",
    /<div class="dawn-sky"[\s\S]*?(?=<div class="boot-card">)/,
  ).replace(/\/src\/welcome-deck\/painted\/\w+\.webp/g, pictureUrl);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    <meta name="theme-color" content="#a8bbe2" />
    <title>${WORDS.title}</title>
    ${style}
  </head>
  <body>
    <main id="app-boot" class="is-failed">
      ${sky}<div class="boot-card">
        <h1>${WORDS.heading}</h1>
        <p>${WORDS.text}</p>
        <a href="/">${WORDS.again}</a>
      </div>
    </main>
  </body>
</html>
`;
}

export function offlinePageFile(): Plugin {
  return {
    name: "offline-page",
    apply: "build",
    generateBundle(_options, bundle) {
      const assets = Object.values(bundle).filter(
        (file): file is Rollup.OutputAsset => file.type === "asset",
      );
      const page = offlinePage(
        readFileSync(new URL("../index.html", import.meta.url), "utf8"),
        (source) => {
          const asset = assets.find((file) =>
            file.originalFileNames.some((name) => `/${name}`.endsWith(source)),
          );
          if (!asset) throw new Error(`offline-page: no file for ${source}`);
          return `/${asset.fileName}`;
        },
      );
      this.emitFile({ type: "asset", fileName: "offline.html", source: page });
    },
  };
}
