// The story's recorded sounds (sounds/sound-files.ts; owner, 21 Dec: the
// story's sounds more real): every story cue names a recording that is
// in the game, CC0 and credited, short, levelled to the recipe it stands in
// for, and decoded at launch, so none is fetched when it is due.
import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CUE_SOUNDS,
  SOUND_FILES,
  SoundLibrary,
  type SoundId,
} from "../../apps/client/src/sounds/sound-files";
import { COMIC_RECORDINGS } from "../../apps/client/src/story/comic/comic-sounds";
import { CHAPTER_1_OPENING } from "../../apps/client/src/story/comic/chapters/chapter-1-opening";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";

const DIR = "apps/client/src/sounds";
const file = (id: SoundId) => `${DIR}/${id}.m4a`;
/** The star reveal's cues (story/star-reveal.ts, sfx-recipes.ts). */
const STAR_CUES = ["star-1", "star-2", "star-3", "star-fly", "stars-all"];

/**
 * Each recording's loudest 50 ms at gain 1 and its call's volume, and its
 * recipe's, rendered offline in Chromium through the effects bus at the
 * default sliders, through a phone speaker's range (300 Hz to 9 kHz) and
 * in full (PR #1505, 21 Dec). The recipes' noise makes them vary by about
 * a decibel from one rendering to the next.
 */
const MEASURED: Record<
  SoundId,
  { phone: number; full: number; recipePhone: number; recipeFull: number }
> = {
  "story-hum": {
    phone: -22.9,
    full: -10.5,
    recipePhone: -53.9,
    recipeFull: -23.5,
  },
  "story-sour": {
    phone: -22.9,
    full: -10.6,
    recipePhone: -59.4,
    recipeFull: -25.1,
  },
  "story-breeze": {
    phone: -15.1,
    full: -15.1,
    recipePhone: -39.1,
    recipeFull: -38.9,
  },
  "story-snore": {
    phone: -22.0,
    full: -16.9,
    recipePhone: -38.6,
    recipeFull: -33.6,
  },
  "story-burst": {
    phone: -25.9,
    full: -18.5,
    recipePhone: -36.8,
    recipeFull: -25.1,
  },
  "story-patter": {
    phone: -23.4,
    full: -23.1,
    recipePhone: -45.7,
    recipeFull: -45.4,
  },
  "story-pop": {
    phone: -43.1,
    full: -43.1,
    recipePhone: -51.1,
    recipeFull: -51.0,
  },
  "story-turn": {
    phone: -40.7,
    full: -39.7,
    recipePhone: -51.0,
    recipeFull: -50.6,
  },
  "star-1": {
    phone: -30.0,
    full: -27.5,
    recipePhone: -33.7,
    recipeFull: -33.6,
  },
  "star-2": {
    phone: -30.9,
    full: -27.9,
    recipePhone: -33.7,
    recipeFull: -33.7,
  },
  "star-3": {
    phone: -33.1,
    full: -30.4,
    recipePhone: -33.7,
    recipeFull: -33.7,
  },
  "star-fly": {
    phone: -23.5,
    full: -18.7,
    recipePhone: -45.1,
    recipeFull: -44.9,
  },
  // The Keepers' notes, 22 Dec, the same way but for the last stages after
  // the bus: that rendering reads star-1 5 dB over its row above, file and
  // recipe alike, so compare a note only with its own recipe.
  "story-note-do": {
    phone: -15.7,
    full: -17.1,
    recipePhone: -26.8,
    recipeFull: -28.3,
  },
  "story-note-re": {
    phone: -15.8,
    full: -17,
    recipePhone: -27.1,
    recipeFull: -28.3,
  },
  "story-note-mi": {
    phone: -16.2,
    full: -17.3,
    recipePhone: -27.3,
    recipeFull: -28.3,
  },
  "story-note-fa": {
    phone: -16.2,
    full: -17.1,
    recipePhone: -27.4,
    recipeFull: -28.3,
  },
  "story-note-sol": {
    phone: -16.6,
    full: -17.3,
    recipePhone: -27.5,
    recipeFull: -28.3,
  },
  "story-note-la": {
    phone: -16.7,
    full: -17.4,
    recipePhone: -27.7,
    recipeFull: -28.3,
  },
  "story-note-ti": {
    phone: -18.4,
    full: -18.9,
    recipePhone: -27.8,
    recipeFull: -28.3,
  },
  "story-note-high-do": {
    phone: -17,
    full: -17.4,
    recipePhone: -27.8,
    recipeFull: -28.3,
  },
  "stars-all": {
    phone: -25.8,
    full: -22.4,
    recipePhone: -23.9,
    recipeFull: -23.9,
  },
};
const db = (gain: number) => 20 * Math.log10(gain);
/** A recording's level in the game, through a phone's range. */
const phone = (id: SoundId) => MEASURED[id].phone + db(SOUND_FILES[id].gain);

describe("the story's recorded sounds", () => {
  it("names a recording for every cue the story plays", () => {
    const comicCues = new Set(
      CHAPTER_1_OPENING.pages.flatMap((p) =>
        p.panels.flatMap((panel) => panelCues(panel).map(([, cue]) => cue)),
      ),
    );
    for (const cue of comicCues)
      expect(COMIC_RECORDINGS[cue], `comic cue ${cue}`).toBeDefined();
    for (const cue of STAR_CUES)
      expect(CUE_SOUNDS[cue as keyof typeof CUE_SOUNDS], cue).toBeDefined();
    // The sour note is heard with its lettering, in panel 1.
    expect(comicCues).toContain("sour");
  });

  it("ships each as a short AAC file, CC0 and credited", () => {
    const credits = readFileSync(`${DIR}/CREDITS.md`, "utf8");
    for (const id of Object.keys(SOUND_FILES) as SoundId[]) {
      const bytes = readFileSync(file(id));
      // An MPEG-4 file ("ftyp" at byte 4), a few kilobytes.
      expect(bytes.subarray(4, 8).toString("latin1"), id).toBe("ftyp");
      expect(statSync(file(id)).size, id).toBeLessThan(64 * 1024);
      // Its row in the credits: the file, a source page and CC0.
      const row = credits.split("\n").find((l) => l.includes(`${id}.m4a`));
      expect(row, `${id} in CREDITS.md`).toBeDefined();
      // Made by a script of the game's own: nobody's recording in it.
      if (id.startsWith("story-note-")) {
        expect(row, id).toMatch(/make-keeper-notes\.py.*\| the game's own \|$/);
        continue;
      }
      expect(row, id).toMatch(/https:\/\/opengameart\.org\/content\//);
      expect(row, id).toMatch(/\| CC0 \|$/);
    }
    // No row names another licence.
    for (const row of credits.split("\n").filter((l) => l.startsWith("| `")))
      expect(row).not.toMatch(/CC-BY|OGA-BY|GPL|non-commercial/i);
  });

  it("plays each at its recipe's level, the hum under the KRUMP", () => {
    for (const id of Object.keys(SOUND_FILES) as SoundId[]) {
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

  it("fetches and decodes each once, all at the load, none later", async () => {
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
    await lib.load(ctx);
    expect(lib.decoded().sort()).toEqual([...ids].sort());
    expect(fetched.sort()).toEqual(ids.map((id) => SOUND_FILES[id].url).sort());
    await lib.load(ctx);
    expect(fetched).toHaveLength(ids.length);
    // A file that can't be had: the others still decode, its recipe plays.
    const bad = new SoundLibrary(async (url) => {
      if (url === SOUND_FILES["story-hum"].url) throw new Error("offline");
      return new ArrayBuffer(8);
    });
    await bad.load(ctx);
    expect(bad.ready("story-hum")).toBeUndefined();
    expect(bad.decoded()).toHaveLength(ids.length - 1);
  });
});
