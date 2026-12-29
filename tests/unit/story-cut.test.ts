import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { build, type Rollup } from "vite";
import { describe, expect, it } from "vitest";
import {
  storyContent,
  storyCut,
  storyLeftIn,
} from "../../apps/client/build-tools/story-cut";
import { STORY_LINES_BY_CHAPTER } from "../../packages/shared/src/story/lines";

// The iPhone app carries none of story mode's pictures, sounds or words
// while the mode is off (apps/client/build-tools/story-cut.ts): Apple
// reviews what is inside the app.
const CLIENT = resolve("apps/client");
const SHARED = resolve("packages/shared/src");
const MEDIA = /\.(webp|png|jpe?g|svg|m4a|mp3|ogg|wav)$/;

const filesIn = (dir: string) =>
  readdirSync(`${CLIENT}/src/${dir}`, { recursive: true, encoding: "utf8" })
    .map((file) => `${CLIENT}/src/${dir}/${file.replaceAll("\\", "/")}`)
    .filter((file) => /\.\w+$/.test(file));

/** The game's sounds, words and comic scenery, built as the app builds them. */
async function built(cut: boolean) {
  const entry = "\0story-cut-test";
  const out = (await build({
    root: CLIENT,
    configFile: false,
    logLevel: "silent",
    publicDir: false,
    build: {
      write: false,
      minify: false,
      rollupOptions: { input: entry, preserveEntrySignatures: "strict" },
    },
    plugins: [
      cut && storyCut(),
      {
        name: "entry",
        resolveId: (id) => (id === entry ? id : undefined),
        load: (id) =>
          id === entry
            ? `export { SOUND_FILES } from "${CLIENT}/src/sounds/sound-files.ts";
               export { ENGLISH } from "${CLIENT}/src/i18n/lines.ts";
               export { default as vi } from "${CLIENT}/src/i18n/locales/vi.ts";
               export { STORY_LINES_BY_CHAPTER } from "${SHARED}/story/lines.ts";
               export { pictureUrl } from "${CLIENT}/src/story/comic/scenery/pictures.ts";`
            : undefined,
      },
    ],
  })) as Rollup.RollupOutput;
  const assets = out.output.flatMap((f) =>
    f.type === "asset" ? f.originalFileNames : [],
  );
  const code = out.output
    .map((f) => (f.type === "chunk" ? f.code : ""))
    .join("\n");
  return { assets, code };
}

describe("story mode's content stays out of the iPhone app", () => {
  it("knows every picture and sound in the story's folder", () => {
    const media = filesIn("story").filter((file) => MEDIA.test(file));
    expect(media.length).toBeGreaterThan(0);
    expect(media.filter((file) => !storyContent(file))).toEqual([]);
  });

  it("knows the story's sounds and words, and nothing else's", () => {
    for (const dir of ["sounds", "i18n/areas"])
      for (const file of filesIn(dir)) {
        if (dir === "sounds" && !MEDIA.test(file)) continue;
        expect(!!storyContent(file), file).toBe(/\/story[^/]*/.test(file));
      }
    // "history" holds the word "story".
    for (const file of filesIn("screens"))
      expect(storyContent(file), file).toBeUndefined();
  });

  it("is in a build without the cut, and gone with it", async () => {
    const [whole, cut] = await Promise.all([built(false), built(true)]);
    expect(storyLeftIn(whole.assets)).not.toEqual([]);
    expect(whole.code).toContain('"storymap.title"');
    expect(storyLeftIn(cut.assets)).toEqual([]);
    expect(cut.code).not.toMatch(/"storymap\.|"storyintro\.|"story\.\w/);
    // What a story room says is in no chapter's file either.
    const said = STORY_LINES_BY_CHAPTER.flatMap((c) => Object.values(c));
    expect(said.length).toBeGreaterThan(0);
    expect(said.filter((line) => !whole.code.includes(line))).toEqual([]);
    expect(said.filter((line) => cut.code.includes(line))).toEqual([]);
    // Small sounds are written into the script: none of those either.
    const inScript = readFileSync(`${CLIENT}/src/sounds/story-turn.m4a`)
      .toString("base64")
      .slice(0, 200);
    expect(whole.code).toContain(inScript);
    expect(cut.code).not.toContain(inScript);
    // The rest of the game's words and sounds are untouched.
    expect(cut.code).toContain('"misc.');
    expect(cut.assets.length).toBeGreaterThan(0);
  });
});
