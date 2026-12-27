// What is heard behind a story comic's pages (owner, 27 Dec: "cảnh có biển
// thì có tiếng biển ào ạc, cảnh đêm khuya thì có tiếng côn trùng"):
// story/comic/soundscapes/ says it, comic-soundscape.ts plays it,
// docs/audio/story-soundscapes.md has the table and how it was measured.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import type { BedLayer } from "../../apps/client/src/sounds/sound-beds";
import {
  BED_IDS,
  SOUND_FILES,
  type BedId,
  type SoundId,
} from "../../apps/client/src/sounds/sound-files";
import { COMICS, comicById } from "../../apps/client/src/story/comic/comics";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import {
  ComicSoundscape,
  NOTE_LEAD_MS,
  UNDER_NOTE,
  UNDER_SONG,
  levelAt,
  quietStretches,
} from "../../apps/client/src/story/comic/comic-soundscape";
import {
  comicBeds,
  strayRecordings,
} from "../../apps/client/src/story/comic/comic-recordings";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";
import {
  CueTakes,
  cueRecordings,
} from "../../apps/client/src/story/comic/cues/takes";
import {
  SOUND_SHEETS,
  placeOf,
  silenceOf,
} from "../../apps/client/src/story/comic/soundscapes";
import { PLACES } from "../../apps/client/src/story/comic/soundscapes/places";
import LEVELS from "../../apps/client/src/story/comic/soundscapes/places.levels.json";

const PANELS = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel, i) => ({
      name: `${comic.id} ${page.id}/${i}`,
      panel,
    })),
  ),
);
const panelOf = (comic: string, page: string): ComicPanel =>
  comicById(comic)!.pages.find((p) => p.id === page)!.panels[0];
/** Every short sound as measured, at gain 1 (files/<set>.levels.json). */
const FILES = "apps/client/src/sounds/files";
const SHORT_LEVELS: Record<string, { phone: number }> = Object.assign(
  {},
  ...readdirSync(FILES)
    .filter((f) => f.endsWith(".levels.json"))
    .map((f) => JSON.parse(readFileSync(`${FILES}/${f}`, "utf8"))),
);
const db = (gain: number) => 20 * Math.log10(gain);
/** The cues that carry the plot. */
const PLOT = ["hum", "sour", "mm", "keeperNote"] as const;

describe("where a comic's pages are heard", () => {
  it("every panel has a place, or a silence with its reason", () => {
    for (const { name, panel } of PANELS) {
      const why = silenceOf(panel);
      if (why !== undefined) expect(why.length, name).toBeGreaterThan(10);
      else expect(PLACES[placeOf(panel)!], name).toBeDefined();
    }
  });
  it("every hush says why, and stands in its panel's time", () => {
    for (const { name, panel } of PANELS)
      for (const hush of panel.sound?.hush ?? []) {
        expect(hush.why.length, name).toBeGreaterThan(10);
        expect(hush.until ?? Infinity, name).toBeGreaterThan(hush.at);
        expect(hush.at, name).toBeLessThan(panel.ms);
      }
  });
  it("a sheet names only comics and pages there are, and cues in their time", () => {
    for (const [id, sheet] of Object.entries(SOUND_SHEETS)) {
      const comic = comicById(id);
      // (A chapter's sheet may be here before its comics.)
      if (!comic) {
        expect(
          COMICS.some((c) => c.id.startsWith(id.split(".")[0])),
          id,
        ).toBe(false);
        continue;
      }
      for (const [key, { cues = [] }] of Object.entries(sheet)) {
        const [pageId, n = "0"] = key.split("/");
        const panel = comic.pages.find((p) => p.id === pageId)?.panels[+n];
        expect(panel, `${id} ${key}`).toBeDefined();
        for (const { at, repeat } of cues)
          expect(
            at + ((repeat?.times ?? 1) - 1) * (repeat?.every ?? 0),
            `${id} ${key}`,
          ).toBeLessThan(panel!.ms);
      }
    }
  });
  it("the sea is where there is a sea, the insects are at night", () => {
    const beds = (comic: string, page: string) =>
      PLACES[placeOf(panelOf(comic, page))!].beds.map((b) => b.bed);
    expect(beds("ch2.opening", "tidefin")).toContain("story-bed-surf");
    expect(beds("ch2.ending", "on-time")).toContain("story-bed-surf");
    expect(beds("ch1.oneNight", "down-the-well")).toContain("story-bed-night");
    for (const [id, place] of Object.entries(PLACES))
      if (place.beds.some((b) => b.bed === "story-bed-night"))
        expect(["evening", "night"], id).toContain(place.hour);
  });
  it("the tide's sound goes with it, and comes back when it does", () => {
    expect(silenceOf(panelOf("ch2.ending", "everybody-leaves"))).toBeDefined();
    expect(silenceOf(panelOf("ch2.ending", "send-them-away"))).toBeDefined();
    expect(placeOf(panelOf("ch2.ending", "nobody-left"))).toBe("shore-tide-in");
  });
});

describe("the beds", () => {
  it("each place has one or two, and strays at uneven times", () => {
    for (const [id, { beds, strays = [] }] of Object.entries(PLACES)) {
      expect([1, 2], id).toContain(beds.length);
      expect(new Set(beds.map((b) => b.bed)).size, id).toBe(beds.length);
      for (const { every, cue } of strays) {
        expect(every[0], id).toBeGreaterThanOrEqual(5);
        expect(every[1], id).toBeGreaterThanOrEqual(every[0] * 2);
        expect(PLOT as readonly string[], id).not.toContain(cue);
      }
    }
  });
  it("each loops for 20 to 40 s, inside its file", () => {
    for (const id of BED_IDS) {
      const { from, to } = SOUND_FILES[id].loop;
      expect(to - from, id).toBeGreaterThanOrEqual(20);
      expect(to - from, id).toBeLessThanOrEqual(40);
      expect(from, id).toBeGreaterThan(0);
      expect(fileSeconds(id), id).toBeGreaterThan(to);
    }
  });
  it("every place is in range: heard on a phone, well under the game's songs", () => {
    expect(Object.keys(LEVELS).sort()).toEqual(Object.keys(PLACES).sort());
    for (const [id, level] of Object.entries(LEVELS)) {
      expect(level.phone, id).toBeGreaterThan(-43.5);
      expect(level.phone, id).toBeLessThan(-38.5);
      // (The songs: -36.4 on average, -29 to -24 at their loudest;
      // docs/music.md.)
      expect(level.phoneMost, id).toBeLessThan(-31);
      expect(level.peak, id).toBeLessThan(-15);
    }
  });
  it("their own sounds are heard over them, and startle nobody", () => {
    for (const [id, { strays = [] }] of Object.entries(PLACES))
      for (const { cue, volume } of strays)
        for (const sound of cueRecordings(cue)) {
          const loudest =
            SHORT_LEVELS[sound].phone + db(SOUND_FILES[sound].gain * volume);
          expect(loudest, `${id} ${sound}`).toBeGreaterThan(-41);
          expect(loudest, `${id} ${sound}`).toBeLessThan(-35);
        }
  });
  it("never more than five in one comic's memory", () => {
    for (const comic of COMICS)
      expect(comicBeds(comic).length, comic.id).toBeLessThanOrEqual(5);
  });
});

describe("the Hum stays clear", () => {
  it("every cue that carries the plot clears the place for it", () => {
    // (The later chapters' notes: held to it from the day they join.)
    const later = [
      ...["answer", "answerFar", "twoThroats", "eighthNote", "fawnHum"],
      ...["heldDo", "heldRe", "heldMi", "heldFa", "heldSol", "heldLa"],
      ...["heldTi", "sevenHeld"],
    ];
    const cues: Readonly<Record<string, { clear?: number }>> = COMIC_CUES;
    for (const id of [...PLOT, ...later])
      if (id in cues) expect(cues[id].clear, id).toBeGreaterThan(1000);
    for (const id of PLOT) expect(cues[id], id).toBeDefined();
  });
  it("every plot note has the place give way for it", () => {
    for (const cue of PLOT)
      expect(COMIC_CUES[cue].clear, cue).toBeGreaterThan(1000);
    for (const { name, panel } of PANELS) {
      const stretches = quietStretches(panel);
      for (const [at, cue] of panelCues(panel))
        if ((PLOT as readonly string[]).includes(cue))
          for (const ms of [at - NOTE_LEAD_MS, at, at + 1000])
            expect(
              levelAt(stretches, ms),
              `${name} ${cue}`,
            ).toBeLessThanOrEqual(UNDER_NOTE);
    }
  });
  it("the place stays down between two notes close together", () => {
    const panel = panelOf("ch1.oneNight", "down-the-well");
    // Its "mm" is at 700 and clears until 1900, the Hum at 2900.
    for (let ms = 700; ms < 4900; ms += 100)
      expect(levelAt(quietStretches(panel), ms), `${ms}`).toBeLessThanOrEqual(
        UNDER_NOTE,
      );
  });
  it("each is 10 dB or more over any place at its loudest", () => {
    const loudest = Math.max(...Object.values(LEVELS).map((l) => l.phoneMost));
    for (const cue of PLOT) {
      const id = COMIC_CUES[cue].recording;
      const note = SHORT_LEVELS[id].phone + db(SOUND_FILES[id].gain);
      expect(note - (loudest + db(UNDER_NOTE)), cue).toBeGreaterThan(10);
    }
  });
});

describe("a cue with several takes", () => {
  it("never plays the same one twice running, and plays them all", () => {
    const takes = new CueTakes();
    const heard = Array.from({ length: 60 }, () => takes.next("stepGround"));
    heard.forEach((id, i) => i && expect(id).not.toBe(heard[i - 1]));
    expect(new Set(heard)).toEqual(new Set(cueRecordings("stepGround")));
    expect(takes.next("hum")).toBe("story-hum");
    expect(takes.next("hum")).toBe("story-hum");
  });
  it("a walk is as many steps, evenly spaced", () => {
    const steps = panelCues(panelOf("ch1.opening", "why")).filter(
      ([, cue]) => cue === "stepGround",
    );
    expect(steps.map(([at]) => at)).toEqual([120, 350, 580, 810, 1040, 1270]);
  });
});

describe("following the reader", () => {
  let asked: { play: [BedId[], number][]; level: [number, number][] };
  let strays: { key: string; at: number }[];
  let released: SoundId[];
  const scape = () =>
    new ComicSoundscape({
      sfx: (call) =>
        void strays.push({ key: call!.key, at: performance.now() }),
      releaseSounds: (ids) => void released.push(...ids),
      beds: {
        play: (layers: readonly BedLayer[], s) =>
          void asked.play.push([layers.map((l) => l.bed), s]),
        level: (level, s) => void asked.level.push([level, s]),
      },
    });
  beforeEach(() => {
    vi.useFakeTimers();
    asked = { play: [], level: [] };
    strays = [];
    released = [];
  });
  afterEach(() => void vi.useRealTimers());
  const at = (comic: string, page: string) => panelOf(comic, page);

  it("pages in one place share one sound; another fades in, in 0.8 to 1.5 s", () => {
    const s = scape();
    s.play(at("ch1.goodWhile", "holding-it"), false);
    s.play(at("ch1.goodWhile", "kept-away"), false);
    s.play(at("ch1.goodWhile", "with-your-face"), false);
    expect(asked.play).toHaveLength(1);
    s.play(at("ch1.goodWhile", "quiet"), false);
    expect(asked.play).toHaveLength(2);
    expect(asked.play[1][0]).toContain("story-bed-night");
    expect(asked.play[1][1]).toBeGreaterThanOrEqual(0.8);
    expect(asked.play[1][1]).toBeLessThanOrEqual(1.5);
  });
  it("goes quiet for a written hush, and comes back on the next page", () => {
    const s = scape();
    s.play(at("ch1.goodWhile", "did-not-ask"), false);
    expect(asked.level).toEqual([]);
    vi.advanceTimersByTime(1700);
    expect(asked.level.at(-1)![0]).toBe(0);
    s.play(at("ch1.goodWhile", "with-your-face"), false);
    expect(asked.level.at(-1)![0]).toBe(1);
  });
  it("gives way before the Hum and comes back after it", () => {
    const s = scape();
    s.play(at("ch1.oneNight", "slipped"), false); // the Hum at 300
    expect(asked.level.at(-1)![0]).toBeCloseTo(UNDER_NOTE);
    vi.advanceTimersByTime(2200);
    expect(asked.level.at(-1)![0]).toBeCloseTo(UNDER_NOTE);
    vi.advanceTimersByTime(200);
    expect(asked.level.at(-1)![0]).toBe(1);
  });
  it("is softer under a song", () => {
    const s = scape();
    s.play(at("ch1.opening", "burst"), true);
    expect(asked.level.at(-1)![0]).toBeCloseTo(UNDER_SONG);
  });
  it("a tap that finishes a panel keeps a hush for good, drops one to come", () => {
    const s = scape();
    s.play(at("ch1.goodWhile", "did-not-ask"), false);
    s.hurry();
    expect(asked.level.at(-1)![0]).toBe(0);
    s.play(at("ch1.oneNight", "down-the-well"), false);
    vi.advanceTimersByTime(100);
    s.hurry();
    const before = asked.level.length;
    vi.advanceTimersByTime(1500); // the hush at 1900 is not reached any more
    s.hurry();
    vi.advanceTimersByTime(3000);
    expect(asked.level.slice(before).every(([l]) => l > 0)).toBe(true);
  });
  it("its own sounds come at uneven times, never in a hush, never after the close", () => {
    const s = scape();
    s.play(at("ch2.opening", "tea-bell"), false);
    vi.advanceTimersByTime(200_000);
    expect(strays.length).toBeGreaterThan(10);
    expect(new Set(strays.map((x) => x.key))).toEqual(
      new Set(["place:farGull"]),
    );
    const gaps = strays.slice(1).map((x, i) => Math.round(x.at - strays[i].at));
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(8000);
    expect(new Set(gaps).size).toBeGreaterThan(gaps.length / 2);
    strays = [];
    s.play(at("ch2.ending", "everybody-leaves"), false); // a silence
    vi.advanceTimersByTime(60_000);
    expect(strays).toEqual([]);
    s.play(at("ch2.opening", "tea-bell"), false);
    s.close();
    expect(asked.play.at(-1)![0]).toEqual([]);
    expect(released).toEqual(BED_IDS);
    vi.advanceTimersByTime(60_000);
    expect(strays).toEqual([]);
  });
  it("asks for all a comic's places need before it opens", () => {
    const comic = comicById("ch2.ending")!;
    expect(comicBeds(comic)).toContain("story-bed-surf");
    expect(comicBeds(comic)).toContain("story-bed-night");
    expect(strayRecordings(comic)).toContain("story-far-gull-2");
  });
});

/** How long an .m4a says it is: its `mvhd` box, version 0. */
function fileSeconds(id: SoundId) {
  const bytes = readFileSync(`apps/client/src/sounds/${id}.m4a`);
  const at = bytes.indexOf("mvhd") + 4;
  return bytes.readUInt32BE(at + 16) / bytes.readUInt32BE(at + 12);
}
