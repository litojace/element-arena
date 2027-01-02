// The story's recorded sounds (sounds/sound-files.ts; owner, 21 Dec: the
// story's sounds more real): every story cue names a recording that is
// in the game, CC0 and credited, short, levelled to the recipe it stands in
// for, and decoded before the screen that plays them shows.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  BED_IDS,
  CUE_SOUNDS,
  SOUND_FILES,
  SOUND_SETS,
  SoundLibrary,
  type SoundId,
} from "../../apps/client/src/sounds/sound-files";
import { DecodeLine } from "../../apps/client/src/music/decode-line";
import { MusicLibrary } from "../../apps/client/src/music-files";
import { COMIC_CUES, CUE_FILES } from "../../apps/client/src/story/comic/cues";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import { cueRecordings } from "../../apps/client/src/story/comic/cues/takes";

const DIR = "apps/client/src/sounds";
/** The short ones: the beds that loop behind a page are measured by place
 *  (tests/unit/story-soundscapes.test.ts). */
const SHORT = (Object.keys(SOUND_FILES) as SoundId[]).filter(
  (id) => !(BED_IDS as SoundId[]).includes(id),
);
const file = (id: SoundId) => `${DIR}/${id}.m4a`;
/** The star reveal's cues (story/star-reveal.ts, sfx-recipes.ts). */
const STAR_CUES = ["star-1", "star-2", "star-3", "star-fly", "stars-all"];

/**
 * Each recording's loudest 50 ms at gain 1 and its call's volume, and its
 * recipe's, rendered offline in Chromium through the effects bus at the
 * default sliders, through a phone speaker's range (300 Hz to 9 kHz) and
 * in full (PR #1505, 21 Dec). The recipes' noise makes them vary by about
 * a decibel from one rendering to the next. A set's are beside it, in
 * files/<set>.levels.json.
 *
 * The Keepers' notes' (22 Dec) leave out the last stages after the bus: that
 * rendering reads star-1 5 dB over its row, file and recipe alike, so compare
 * a note only with its own recipe.
 */
type Level = {
  phone: number;
  full: number;
  recipePhone: number;
  recipeFull: number;
};
const LEVEL_FILES = readdirSync(`${DIR}/files`).filter((f) =>
  f.endsWith(".levels.json"),
);
const MEASURED = Object.assign(
  {},
  ...LEVEL_FILES.map((f) =>
    JSON.parse(readFileSync(`${DIR}/files/${f}`, "utf8")),
  ),
) as Record<SoundId, Level>;
const db = (gain: number) => 20 * Math.log10(gain);
/** A recording's level in the game, through a phone's range. */
const phone = (id: SoundId) => MEASURED[id].phone + db(SOUND_FILES[id].gain);

describe("the story's recorded sounds", () => {
  it("names a recording for every cue the story plays", () => {
    const comicCues = new Set(
      COMICS.flatMap((c) => c.pages)
        .flatMap((p) => p.panels)
        .flatMap((panel) => panelCues(panel).map(([, cue]) => cue)),
    );
    for (const cue of comicCues)
      for (const id of cueRecordings(cue))
        expect(SOUND_FILES[id], `comic cue ${cue}`).toBeDefined();
    for (const cue of STAR_CUES)
      expect(CUE_SOUNDS[cue as keyof typeof CUE_SOUNDS], cue).toBeDefined();
    // The sour note is heard with its lettering, in panel 1.
    expect(comicCues).toContain("sour");
  });

  it("no two sets use one name, for a recording or a cue", () => {
    const ids = SOUND_SETS.flatMap((set) => Object.keys(set));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.sort()).toEqual(Object.keys(SOUND_FILES).sort());
    expect(Object.keys(MEASURED).sort()).toEqual([...SHORT].sort());
    const cues = CUE_FILES.flatMap((file) => Object.keys(file));
    expect(new Set(cues).size).toBe(cues.length);
    expect(cues.sort()).toEqual(Object.keys(COMIC_CUES).sort());
  });

  it("ships each as a short AAC file, CC0 and credited", () => {
    const credits = readFileSync(`${DIR}/CREDITS.md`, "utf8");
    for (const id of Object.keys(SOUND_FILES) as SoundId[]) {
      const bytes = readFileSync(file(id));
      // An MPEG-4 file ("ftyp" at byte 4), a few kilobytes.
      expect(bytes.subarray(4, 8).toString("latin1"), id).toBe("ftyp");
      // (A bed loops for half a minute.)
      const most = SHORT.includes(id) ? 64 : 200;
      expect(statSync(file(id)).size, id).toBeLessThan(most * 1024);
      // Its row in the credits: the file, a source page (or the script that
      // made it out of nothing) and CC0.
      const row = credits.split("\n").find((l) => l.includes(`${id}.m4a`));
      expect(row, `${id} in CREDITS.md`).toBeDefined();
      expect(row, id).toMatch(
        /https:\/\/opengameart\.org\/content\/|https:\/\/github\.com\/sgossner\/|Nothing recorded: .*`scripts\/sounds\/(?:voices\/|make-[a-z-]+\.py)`/,
      );
      expect(row, id).toMatch(/\| CC0 +\|$/);
    }
    // No row names another licence.
    for (const row of credits.split("\n").filter((l) => l.startsWith("| `")))
      expect(row).not.toMatch(/CC-BY|OGA-BY|GPL|non-commercial/i);
  });

  it("plays each at its recipe's level, the hum under the KRUMP", () => {
    for (const id of SHORT) {
      const m = MEASURED[id];
      const gain = db(SOUND_FILES[id].gain);
      if (id === "story-hum" || id === "story-sour") {
        // Its recipe is below a phone's range: never louder than it was.
        expect(m.full + gain, id).toBeLessThanOrEqual(m.recipeFull + 0.5);
        continue;
      }
      expect(Math.abs(m.phone + gain - m.recipePhone), id).toBeLessThan(1.6);
    }
    // On a phone, the hum and the sour note 6 dB under the burst.
    expect(phone("story-hum")).toBeLessThanOrEqual(phone("story-burst") - 6);
    expect(phone("story-sour")).toBeLessThanOrEqual(phone("story-burst") - 6);
  });

  it("gives Lumoth a small yawn of its own, under the great one", () => {
    expect(COMIC_CUES.smallYawn.recording).toBe("story-small-yawn");
    // About 2 dB under Snoozaku's, and shorter (the same bit rate in both).
    expect(phone("story-small-yawn")).toBeLessThan(phone("story-yawn") - 1);
    expect(phone("story-small-yawn")).toBeGreaterThan(phone("story-yawn") - 5);
    expect(statSync(file("story-small-yawn")).size).toBeLessThan(
      statSync(file("story-yawn")).size * 0.85,
    );
  });

  it("fetches and decodes each once, and only those asked for", async () => {
    const fetched: string[] = [];
    const lib = new SoundLibrary(async (url) => {
      fetched.push(url);
      return new TextEncoder().encode(url).buffer as ArrayBuffer;
    });
    const ctx = {
      decodeAudioData: (data: ArrayBuffer, ok: (b: unknown) => void) =>
        ok({ url: new TextDecoder().decode(data) }),
    } as unknown as BaseAudioContext;
    const ids = Object.keys(SOUND_FILES) as SoundId[];
    expect(ids.some((id) => lib.ready(id))).toBe(false);
    await lib.load(ctx, ["star-1"]);
    expect(lib.decoded()).toEqual(["star-1"]);
    expect(lib.settled(["star-1"])).toBe(true);
    expect(lib.settled(["star-1", "star-2"])).toBe(false);
    await lib.load(ctx, ids);
    expect(lib.decoded().sort()).toEqual([...ids].sort());
    expect(fetched.sort()).toEqual(ids.map((id) => SOUND_FILES[id].url).sort());
    await lib.load(ctx, ids);
    expect(fetched).toHaveLength(ids.length);
    // A file that can't be had: the others still decode, its recipe plays.
    let offline = true;
    const bad = new SoundLibrary(async (url) => {
      if (offline && url === SOUND_FILES["story-hum"].url)
        throw new Error("offline");
      return new ArrayBuffer(8);
    });
    await bad.load(ctx, ids);
    expect(bad.ready("story-hum")).toBeUndefined();
    expect(bad.decoded()).toHaveLength(ids.length - 1);
    // Nothing waits for it, and the next screen that asks tries it again.
    expect(bad.settled(ids)).toBe(true);
    offline = false;
    await bad.load(ctx, ["story-hum"]);
    expect(bad.ready("story-hum")).toBeDefined();
  });

  // The iPhone app has no story files while story mode is off
  // (build-tools/story-cut.ts): each address is empty there.
  it("never asks for a sound its build left out, nor waits for it", async () => {
    const hum = SOUND_FILES["story-hum"] as { url: string };
    const { url } = hum;
    hum.url = "";
    try {
      const fetcher = vi.fn(async () => new ArrayBuffer(8));
      const lib = new SoundLibrary(fetcher);
      await lib.load({} as BaseAudioContext, ["story-hum"]);
      expect(fetcher).not.toHaveBeenCalled();
      expect(lib.settled(["story-hum"])).toBe(true);
      expect(lib.ready("story-hum")).toBeUndefined();
    } finally {
      hum.url = url;
    }
  });

  it("decodes one at a time, songs in the same line", async () => {
    const line = new DecodeLine();
    let atOnce = 0,
      most = 0;
    const ctx = {
      decodeAudioData: (_: ArrayBuffer, ok: (b: unknown) => void) => {
        most = Math.max(most, ++atOnce);
        setTimeout(() => {
          atOnce--;
          ok({});
        }, 1);
      },
    } as unknown as BaseAudioContext;
    const bytes = async () => new ArrayBuffer(8);
    await Promise.all([
      new SoundLibrary(bytes, line).load(ctx, ["star-1", "star-2", "star-3"]),
      new MusicLibrary(bytes, line).load(ctx, "lobby"),
    ]);
    expect(most).toBe(1);
  });

  it("letters a snort only where one is heard", () => {
    const silent = COMICS.flatMap((comic) =>
      comic.pages.flatMap((page) =>
        page.panels
          .filter(({ sounds }) => sounds?.some(({ text }) => text === "SNORT"))
          .filter(({ cues }) => !cues?.some(({ cue }) => cue === "snort"))
          .map(() => `${comic.id}/${page.id}`),
      ),
    );
    expect(silent).toEqual([]);
  });
});
