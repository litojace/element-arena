import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * No font is loaded Latin-only where Vietnamese can appear (owner, 8 Dec,
 * after the 20-heritage post drew Đ, ồ, ộ in another face; docs/ui-themes.md,
 * "Fonts: no fallback"). A file that loads a font's Latin half
 * (`<font>-latin-<weight>-normal.woff2`) loads its Vietnamese half too.
 * The rendered check is tests/visual/font-fallback.ts; this one catches a
 * Latin-only font before anything is drawn.
 */

/** Files that may load a Latin half alone, and why. This list may only
 * shrink. */
const LATIN_ONLY: Record<string, string> = {
  // Preloads for the boot screen; fonts.css declares the Vietnamese halves.
  "apps/client/index.html": "anton archivo",
  // The startup curtain's faces before the theme is on the page; once it
  // is, fonts.css's Vietnamese halves join the same families
  // (startup-curtain.spec.ts checks its Vietnamese words).
  "apps/client/src/server-connection.css": "anton archivo",
  // Legal pages: English in every language (owner, 4 Dec).
  "apps/client/public/legal.css": "anton archivo",
  "apps/site/legal.css": "anton archivo",
  // The site is English; a preload only (site.css loads both halves).
  "apps/site/index.html": "anton",
  // A developer's preview page, not shipped to players.
  "apps/client/boss-animation-preview.html": "barlow-condensed",
  // Draws only TUSSLE TAILS and CREATURE BATTLES, as paths.
  "scripts/wordmark/build.py": "anton barlow-condensed",
  // Pillow takes one file per font; its Checked font refuses a letter
  // the file lacks.
  "scripts/instagram/make-reel.py": "anton archivo",
};

const ROOTS = ["apps/client", "apps/site", "scripts", "docs/readme"];
const EXT = /\.(css|ts|mts|mjs|js|html|py|svg)$/;
/**
 * The built game the apps copy in (`cap sync`, git ignores them): checked
 * as their source already, and a stale copy would be read as code.
 */
const BUILD_COPIES = new Set([
  join("apps/client/ios/App/App/public"),
  join("apps/client/android/app/src/main/assets/public"),
  join("apps/client/android/app/build"),
]);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === "node_modules" || name === "dist" || name.startsWith("."))
      return [];
    const path = join(dir, name);
    if (BUILD_COPIES.has(path)) return [];
    return statSync(path).isDirectory()
      ? files(path)
      : EXT.test(name)
        ? [path]
        : [];
  });
}

describe("font subsets", () => {
  it("every font loaded in its Latin half is loaded in its Vietnamese half too", () => {
    const found: string[] = [];
    for (const file of ROOTS.flatMap((r) => files(r))) {
      const text = readFileSync(file, "utf8");
      const latin = new Set(
        Array.from(
          text.matchAll(/([a-z][a-z-]*?)-latin-([a-z0-9]+)-normal\.woff2/g),
          (m) => `${m[1]}|${m[2]}`,
        ),
      );
      for (const key of latin) {
        const [font, weight] = key.split("|");
        if (text.includes(`${font}-vietnamese-${weight}-normal.woff2`))
          continue;
        if (LATIN_ONLY[file]?.split(" ").includes(font)) continue;
        found.push(`${file}: ${font} ${weight}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("the exceptions are still needed", () => {
    for (const [file, fonts] of Object.entries(LATIN_ONLY)) {
      const text = readFileSync(file, "utf8");
      for (const font of fonts.split(" "))
        expect(
          new RegExp(`${font}-latin-[a-z0-9]+-normal\\.woff2`).test(text) &&
            !new RegExp(`${font}-vietnamese-`).test(text),
          `${file}: ${font} is no longer Latin-only; drop it from LATIN_ONLY`,
        ).toBe(true);
    }
  });
});
