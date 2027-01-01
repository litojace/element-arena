// What is heard behind a story comic's pages (owner, 27 Dec: "cảnh có biển
// thì có tiếng biển ào ạc"; 31 Dec, of the birds and insects that went on
// behind them: "Ồn và nhức đầu"):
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
  PLACE_LEVEL,
  UNDER_NOTE,
  bedsOf,
  levelAt,
  quietStretches,
} from "../../apps/client/src/story/comic/comic-soundscape";
import { comicBeds } from "../../apps/client/src/story/comic/comic-recordings";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";
import { RUNG_DB } from "../../apps/client/src/story/comic/cues/rungs";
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
/** Every place as a comic plays it: measured at its beds' own level. */
const IN_A_COMIC = Object.entries(LEVELS).map(([id, level]) => ({
  id,
  phone: level.phone + db(PLACE_LEVEL),
  phoneMost: level.phoneMost + db(PLACE_LEVEL),
  shrill: level.shrill + db(PLACE_LEVEL),
}));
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
  it("the sea is where there is a sea", () => {
    const beds = (comic: string, page: string) =>
      PLACES[placeOf(panelOf(comic, page))!].beds.map((b) => b.bed);
    expect(beds("ch2.opening", "tidefin")).toContain("story-bed-surf");
    expect(beds("ch2.ending", "on-time")).toContain("story-bed-surf");
    // (A lake, and a well, are not the sea.)
    expect(beds("ch3.shadow", "mi")).toContain("story-bed-lap");
    for (const [comic, page] of [
      ["ch1.oneNight", "down-the-well"],
      ["ch3.shadow", "mi"],
    ])
      expect(beds(comic, page)).not.toContain("story-bed-surf");
  });
  it("the tide's sound goes with it, and comes back when it does", () => {
    expect(silenceOf(panelOf("ch2.ending", "everybody-leaves"))).toBeDefined();
    expect(silenceOf(panelOf("ch2.ending", "send-them-away"))).toBeDefined();
    expect(placeOf(panelOf("ch2.ending", "nobody-left"))).toBe("shore-tide-in");
  });
});

describe("the beds", () => {
  it("each place has one or two, and nothing now and then", () => {
    for (const [id, { beds, ...rest }] of Object.entries(PLACES)) {
      expect([1, 2], id).toContain(beds.length);
      expect(new Set(beds.map((b) => b.bed)).size, id).toBe(beds.length);
      expect(Object.keys(rest), id).toEqual(["hour"]);
    }
  });
  it("none is of animals but the crickets: weather, water, a fire or people", () => {
    // (A new bed is added here once somebody has checked that no bird, frog
    // or insect is in the recording.)
    expect([...BED_IDS].sort()).toEqual([
      "story-bed-crickets",
      "story-bed-crowd",
      "story-bed-hearth",
      "story-bed-lap",
      "story-bed-leaves",
      "story-bed-rain",
      "story-bed-surf",
      "story-bed-wind",
    ]);
  });
  it("crickets are few and far under the leaves, late at night, among trees", () => {
    // (Owner, 31 Dec: "tiếng dế kêu ... nhỏ nhỏ trong background là hay được
    // dùng cho đêm khuya mà khung cảnh có cây cối". Which of its pictures
    // have trees is checked by eye: docs/audio/story-soundscapes.md.)
    const share = (beds: readonly BedLayer[], bed: BedId) =>
      beds.find((b) => b.bed === bed)?.volume ?? 0;
    const heard = Object.entries(PLACES).filter(([, { beds }]) =>
      share(beds, "story-bed-crickets"),
    );
    expect(heard.map(([id]) => id).sort()).toEqual([
      "gardens-trees",
      "vale-night",
    ]);
    for (const [id, { hour, beds }] of heard) {
      expect(hour, id).toBe("night");
      expect(
        share(beds, "story-bed-crickets") / share(beds, "story-bed-leaves"),
        id,
      ).toBeLessThanOrEqual(0.5);
    }
  });
  it("a far crow calls on one page, and no cricket with it", () => {
    const crows = PANELS.filter(({ panel }) =>
      panelCues(panel).some(([, cue]) => cue === "farCrow"),
    );
    expect(crows.map((c) => c.name)).toEqual([
      "ch3.gardener stay-in-my-light/0",
    ]);
    expect(
      PLACES[placeOf(crows[0].panel)!].beds.map((b) => b.bed),
    ).not.toContain("story-bed-crickets");
  });
  it("nothing shrill goes on behind a page", () => {
    // Over 3 kHz, where birds and insects were at -45 to -40: nothing there
    // that is not 15 dB under the place itself.
    for (const { id, phone, shrill } of IN_A_COMIC) {
      expect(shrill, id).toBeLessThan(-60);
      expect(phone - shrill, id).toBeGreaterThan(15);
    }
  });
  it("a comic plays its places well under what happens on the page", () => {
    for (const id of Object.keys(PLACES) as (keyof typeof PLACES)[])
      bedsOf(id).forEach((bed, i) =>
        expect(bed.volume, id).toBeCloseTo(
          (PLACES[id].beds[i].volume ?? 1) * PLACE_LEVEL,
        ),
      );
    for (const { id, phone } of IN_A_COMIC)
      expect(phone, id).toBeLessThan(RUNG_DB.effect - 10);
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
      expect(level.phone, id).toBeGreaterThan(-45);
      expect(level.phone, id).toBeLessThan(-38.5);
      // (The songs: -36.4 on average, -29 to -24 at their loudest;
      // docs/music.md.)
      expect(level.peak, id).toBeLessThan(-15);
    }
    for (const { id, phoneMost } of IN_A_COMIC)
      expect(phoneMost, id).toBeLessThan(-31);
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
    const loudest = Math.max(...IN_A_COMIC.map((l) => l.phoneMost));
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
  it("a cue that repeats is as many of it, evenly spaced", () => {
    const steps = panelCues(panelOf("ch6.square", "first-bowl")).filter(
      ([, cue]) => cue === "stepStone",
    );
    expect(steps.map(([at]) => at)).toEqual([
      1700, 1850, 2000, 2150, 2300, 2450,
    ]);
  });
});

describe("following the reader", () => {
  let asked: { play: [BedId[], number][]; level: [number, number][] };
  let released: SoundId[];
  const scape = () =>
    new ComicSoundscape({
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
    released = [];
  });
  afterEach(() => void vi.useRealTimers());
  const at = (comic: string, page: string) => panelOf(comic, page);

  it("pages in one place share one sound; another fades in, in 0.8 to 1.5 s", () => {
    const s = scape();
    s.play(at("ch1.goodWhile", "holding-it"));
    s.play(at("ch1.goodWhile", "kept-away"));
    s.play(at("ch1.goodWhile", "with-your-face"));
    expect(asked.play).toHaveLength(1);
    s.play(at("ch1.goodWhile", "quiet"));
    expect(asked.play).toHaveLength(2);
    expect(asked.play[1][1]).toBeGreaterThanOrEqual(0.8);
    expect(asked.play[1][1]).toBeLessThanOrEqual(1.5);
  });
  it("goes quiet for a written hush, and comes back on the next page", () => {
    const s = scape();
    s.play(at("ch1.goodWhile", "did-not-ask"));
    expect(asked.level).toEqual([]);
    vi.advanceTimersByTime(1700);
    expect(asked.level.at(-1)![0]).toBe(0);
    s.play(at("ch1.goodWhile", "with-your-face"));
    expect(asked.level.at(-1)![0]).toBe(1);
  });
  it("gives way before the Hum and comes back after it", () => {
    const s = scape();
    s.play(at("ch1.oneNight", "slipped")); // the Hum at 300
    expect(asked.level.at(-1)![0]).toBeCloseTo(UNDER_NOTE);
    vi.advanceTimersByTime(2200);
    expect(asked.level.at(-1)![0]).toBeCloseTo(UNDER_NOTE);
    vi.advanceTimersByTime(200);
    expect(asked.level.at(-1)![0]).toBe(1);
  });
  it("a tap that finishes a panel keeps a hush for good, drops one to come", () => {
    const s = scape();
    s.play(at("ch1.goodWhile", "did-not-ask"));
    s.hurry();
    expect(asked.level.at(-1)![0]).toBe(0);
    s.play(at("ch1.oneNight", "down-the-well"));
    vi.advanceTimersByTime(100);
    s.hurry();
    const before = asked.level.length;
    vi.advanceTimersByTime(1500); // the hush at 1900 is not reached any more
    s.hurry();
    vi.advanceTimersByTime(3000);
    expect(asked.level.slice(before).every(([l]) => l > 0)).toBe(true);
  });
  it("lets its beds go when the comic closes", () => {
    const s = scape();
    s.play(at("ch2.opening", "tea-bell"));
    s.close();
    expect(asked.play.at(-1)![0]).toEqual([]);
    expect(released).toEqual(BED_IDS);
  });
  it("asks for all a comic's places need before it opens", () => {
    const comic = comicById("ch2.ending")!;
    expect(comicBeds(comic)).toContain("story-bed-surf");
    expect(comicBeds(comic)).toContain("story-bed-lap");
  });
});

/** How long an .m4a says it is: its `mvhd` box, version 0. */
function fileSeconds(id: SoundId) {
  const bytes = readFileSync(`apps/client/src/sounds/${id}.m4a`);
  const at = bytes.indexOf("mvhd") + 4;
  return bytes.readUInt32BE(at + 16) / bytes.readUInt32BE(at + 12);
}
