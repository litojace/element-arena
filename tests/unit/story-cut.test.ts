import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { build, loadConfigFromFile, type Rollup } from "vite";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FRIEND_AVATAR_FILES,
  leavesStoryOut,
  storyContent,
  storyCut,
  storyLeftIn,
} from "../../apps/client/build-tools/story-cut";
import {
  STORY_MODE_ON,
  storyMayOpenEarly,
} from "../../apps/client/src/story/story-flag";
import { STORY_LINES_BY_CHAPTER } from "../../packages/shared/src/story/lines";

// The iPhone and Android apps carry none of story mode's pictures, sounds or
// words while the mode is off (apps/client/build-tools/story-cut.ts): anyone
// can unpack an app, and Apple reviews what is inside.
const CLIENT = resolve("apps/client");
const SHARED = resolve("packages/shared/src");
const MEDIA = /\.(webp|png|jpe?g|svg|m4a|mp3|ogg|wav)$/;

const filesIn = (dir: string) =>
  readdirSync(`${CLIENT}/src/${dir}`, { recursive: true, encoding: "utf8" })
    .map((file) => `${CLIENT}/src/${dir}/${file.replaceAll("\\", "/")}`)
    .filter((file) => /\.\w+$/.test(file));

/** The game's sounds, words, avatars and comic scenery, built as the app builds them. */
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
               export { AVATARS, knownAvatar } from "${SHARED}/avatars.ts";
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

describe("story mode's content stays out of the phone apps", () => {
  afterEach(() => void vi.unstubAllEnvs());

  it.each([
    ["ios", !STORY_MODE_ON],
    ["android", !STORY_MODE_ON],
    ["production", false],
  ])("the real %s build cuts it: %s", async (mode, cuts) => {
    const loaded = await loadConfigFromFile(
      { command: "build", mode },
      `${CLIENT}/vite.config.ts`,
    );
    const names = (loaded!.config.plugins ?? [])
      .flat()
      .map((plugin) => plugin && "name" in plugin && plugin.name);
    expect(names.includes("story-cut")).toBe(cuts);
    expect(leavesStoryOut(mode)).toBe(cuts);
    // A build without the story never asks the server for an admin's early
    // one: no tile there that leads to a missing file.
    vi.stubEnv("MODE", mode);
    if (cuts) expect(storyMayOpenEarly()).toBe(false);
    // The website is where an admin tries the story, content and all.
    if (mode === "production") expect(storyMayOpenEarly()).toBe(true);
  });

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
    expect(whole.code).toContain('"storyquips.voltkit.one"');
    expect(cut.code).not.toMatch(/"story[a-z]*\.\w/);
    // The avatars a friend gives: the app has never heard of them, so another
    // player who wears one shows as the default (avatars.test.ts).
    expect(whole.code).toContain('"ea-avatar-078"');
    expect(cut.code).not.toMatch(/ea-avatar-0(7[89]|8|9)/);
    expect(cut.code).toContain('"ea-avatar-077"');
    // What a story room says is in no chapter's file either.
    const said = STORY_LINES_BY_CHAPTER.flatMap((c) => Object.values(c));
    expect(said.length).toBeGreaterThan(0);
    expect(said.filter((line) => !whole.code.includes(line))).toEqual([]);
    expect(said.filter((line) => cut.code.includes(line))).toEqual([]);
    // Small sounds are written into the script: none of those either.
    const inScript = readFileSync(`${CLIENT}/src/sounds/story-static.m4a`)
      .toString("base64")
      .slice(0, 200);
    expect(whole.code).toContain(inScript);
    expect(cut.code).not.toContain(inScript);
    // The rest of the game's words and sounds are untouched.
    expect(cut.code).toContain('"misc.');
    expect(cut.assets.length).toBeGreaterThan(0);
  });

  it("takes the friends' avatars out of the public files, and no others", async () => {
    expect(FRIEND_AVATAR_FILES).toHaveLength(18);
    const everyone = "assets/avatars/ea-avatar-077.webp";
    const scratch = mkdtempSync(join(tmpdir(), "story-cut-"));
    try {
      const publicDir = join(scratch, "public");
      for (const file of [everyone, ...FRIEND_AVATAR_FILES]) {
        mkdirSync(dirname(join(publicDir, file)), { recursive: true });
        writeFileSync(
          join(publicDir, file),
          readFileSync(`${CLIENT}/public/${file}`),
        );
      }
      writeFileSync(join(scratch, "entry.js"), "export {};");
      const shipped = async (cut: boolean) => {
        const outDir = join(scratch, cut ? "cut" : "whole");
        await build({
          root: scratch,
          configFile: false,
          logLevel: "silent",
          publicDir,
          build: {
            outDir,
            rollupOptions: { input: join(scratch, "entry.js") },
          },
          plugins: [cut && storyCut()],
        });
        return [everyone, ...FRIEND_AVATAR_FILES].filter((file) =>
          existsSync(join(outDir, file)),
        );
      };
      expect(await shipped(false)).toHaveLength(19);
      expect(await shipped(true)).toEqual([everyone]);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  });
});
