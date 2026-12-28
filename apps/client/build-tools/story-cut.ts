import { basename, dirname } from "node:path";
import type { Plugin } from "vite";

/**
 * Leaves story mode's content (its painted pictures, recorded sounds and
 * words) out of a build while the mode is switched off (STORY_MODE_ON,
 * src/story/story-flag.ts). The iPhone app is built with it (vite.config.ts,
 * mode "ios"; docs/ios-app.md, "Story mode stays out of the app"): Apple
 * reviews what is inside an app, and a picture no screen can open has no
 * business there. The website's build and every test keep the content.
 *
 * Content is known by where it lives, so a new chapter is left out with no
 * change here. The mode's code stays: the game imports a few pieces of it
 * (its results, its Keepers), and nothing reaches them without a story
 * stage from the server.
 */
const CONTENT = {
  picture: /\/src\/story\/.+\.(webp|png|jpe?g|svg)$/,
  sound: /\/src\/(sounds\/(.+\/)?story-[^/]+|story\/.+)\.(m4a|mp3|ogg|wav)$/,
  words: /\/src\/i18n\/areas\/story[^/]*\/[^/]+\.ts$/,
  // The lines a story room sends, in English, a file a chapter
  // (packages/shared/src/story/lines.ts joins them).
  lines: /\/shared\/src\/story\/lines\/c\d+\.ts$/,
};
type Kind = keyof typeof CONTENT;

/** What story content a module or file is; undefined: none. */
export function storyContent(id: string): Kind | undefined {
  const path = id.replace(/\?.*$/, "").replaceAll("\\", "/");
  return (Object.keys(CONTENT) as Kind[]).find((k) => CONTENT[k].test(path));
}

/** The module that stands in for left-out content. */
export function storyStandIn(id: string): string | undefined {
  const kind = storyContent(id);
  if (!kind) return undefined;
  const file = id.replace(/\?.*$/, "");
  switch (kind) {
    // A picture's or sound's address: none.
    case "picture":
    case "sound":
      return `export default "";`;
    // An area's lines: English is exported by the area's name, the other
    // languages by default (i18n/lines.ts, i18n/locales/).
    case "words":
      return basename(file) === "en.ts"
        ? `export const ${basename(dirname(file))} = {};`
        : `export default {};`;
    // A chapter's lines: `C1_LINES` of lines/c1.ts.
    case "lines":
      return `export const ${basename(file, ".ts").toUpperCase()}_LINES = {};`;
  }
}

/** The files of a finished build that still are story content. */
export function storyLeftIn(files: readonly string[]) {
  return files.filter((file) => storyContent(`/${file}`));
}

export function storyCut(): Plugin {
  return {
    name: "story-cut",
    apply: "build",
    enforce: "pre",
    load: (id) => storyStandIn(id),
    generateBundle(_options, bundle) {
      // A way in that `load` doesn't see (a stylesheet's url()) stops the
      // build and names the file, rather than shipping it.
      const left = storyLeftIn(
        Object.values(bundle).flatMap((file) =>
          file.type === "asset" ? file.originalFileNames : [],
        ),
      );
      if (left.length)
        this.error(
          `story-cut: story mode is off, but this build still has ${left.join(", ")}`,
        );
    },
  };
}
