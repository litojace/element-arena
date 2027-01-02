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
import { BUBBLE_POP } from "../../apps/client/src/story/comic/bubble-pops";
import { COMICS, comicById } from "../../apps/client/src/story/comic/comics";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import {
  ComicSoundscape,
  NOTE_LEAD_MS,
  PLACE_LEVEL,
  SOUND_LEAD_MS,
  UNDER_NOTE,
  UNDER_SOUND,
  bedsOf,
  levelAt,
  quietStretches,
} from "../../apps/client/src/story/comic/comic-soundscape";
import { comicBeds } from "../../apps/client/src/story/comic/comic-recordings";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import {
  COMIC_CUES,
  type ComicCue,
} from "../../apps/client/src/story/comic/cues";
import { KEEPER_CUES } from "../../apps/client/src/story/comic/cues/keepers";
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
import POP from "../../apps/client/src/story/comic/soundscapes/pop.levels.json";
import {
  DIES_AWAY,
  stopsAfter,
} from "../../apps/client/src/story/comic/cues/cue";
import { HEARD_MS } from "../../apps/client/src/story/comic/cues/heard-for";
import { m4aSeconds } from "../../scripts/sounds/m4a-seconds";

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
  phoneMost: level.phoneMost + db(PLACE_LEVEL),
  middleMost: level.middleMost + db(PLACE_LEVEL),
  busy: level.busy,
}));
/** The cues that carry the plot. */
const PLOT: readonly ComicCue[] = [
  ...(["hum", "sour", "mm", "keeperNote"] as const),
  ...(Object.keys(KEEPER_CUES) as (keyof typeof KEEPER_CUES)[]),
];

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
  it("each place has two at most", () => {
    for (const [id, { beds, noMusic, ...rest }] of Object.entries(PLACES)) {
      expect(beds.length, id).toBeLessThanOrEqual(2);
      expect(new Set(beds.map((b) => b.bed)).size, id).toBe(beds.length);
      expect(Object.keys(rest), id).toEqual(["hour"]);
      expect(noMusic, id).not.toBe("");
    }
  });
  it("none is of animals but the crickets: weather, water, a fire or people", () => {
    // (A new bed is added here once somebody has checked that no bird, frog
    // or insect is in the recording.)
    expect([...BED_IDS].sort()).toEqual([
      "story-bed-crickets",
      "story-bed-crowd",
      "story-bed-drips",
      "story-bed-hearth",
      "story-bed-lap",
      "story-bed-leaves",
      "story-bed-rain",
      "story-bed-storm",
      "story-bed-surf",
      "story-bed-trickle",
      "story-bed-wind",
    ]);
  });
  it("crickets are few, late at night, among trees, with nothing under them", () => {
    // (Owner, 31 Dec: "tiếng dế kêu ... nhỏ nhỏ trong background là hay được
    // dùng cho đêm khuya mà khung cảnh có cây cối". Which of its pictures
    // have trees is checked by eye: docs/audio/story-soundscapes.md.)
    const heard = Object.entries(PLACES).filter(([, { beds }]) =>
      beds.some((b) => b.bed === "story-bed-crickets"),
    );
    expect(heard.map(([id]) => id).sort()).toEqual([
      "gardens-trees",
      "vale-night",
    ]);
    for (const [id, { hour, beds }] of heard) {
      expect(hour, id).toBe("night");
      expect(beds, id).toHaveLength(1);
      // 23 dB under the clear sound of a panel.
      const { phoneMost } = IN_A_COMIC.find((l) => l.id === id)!;
      expect(RUNG_DB.effect - phoneMost, id).toBeGreaterThan(20);
    }
  });
  it("a far crow calls on one page, and nothing else with it", () => {
    const crows = PANELS.filter(({ panel }) =>
      panelCues(panel).some(([, cue]) => cue === "farCrow"),
    );
    expect(crows.map((c) => c.name)).toEqual([
      "ch3.gardener stay-in-my-light/0",
    ]);
    expect(PLACES[placeOf(crows[0].panel)!].beds).toEqual([]);
  });
  it("nothing goes on and on: most of the time a place is silent", () => {
    // (Owner, 31 Dec, of the wind, leaves and sea that never rested: "tiếng
    // gì nữa ồ ồ á là tiếng gì, nó kiểu lấn át tiếng chính".) `busy` is the
    // share of the time it is over -55 dBFS from 200 Hz to 2 kHz.
    for (const { id, busy } of IN_A_COMIC)
      expect(busy, id).toBeLessThanOrEqual(0.5);
    // Wind and leaves: a gust of 2 to 4 s, and 8 s of rest or more.
    for (const id of ["high-stone", "vale-day"])
      expect(IN_A_COMIC.find((l) => l.id === id)!.busy, id).toBeLessThan(0.25);
  });
  it("its loudest moment is 12 dB under a bubble's pop, in the middle too", () => {
    for (const { id, phoneMost, middleMost } of IN_A_COMIC) {
      expect(POP.middleMost - middleMost, id).toBeGreaterThanOrEqual(12);
      expect(POP.phoneMost - phoneMost, id).toBeGreaterThanOrEqual(12);
    }
  });
  it("nor does a gesture's sound come within 3 dB of it", () => {
    expect(POP.phoneMost - RUNG_DB.light).toBeGreaterThanOrEqual(3);
  });
  it("is 20 dB under each bubble's pop by the time it plays, on every page", () => {
    // (The pop is soft, owner, 1 Jan: the place makes the room for it.)
    for (const { name, panel } of PANELS) {
      const place = IN_A_COMIC.find(({ id }) => id === placeOf(panel));
      if (!place) continue;
      const quiet = quietStretches(panel);
      for (const [at, cue, volume = 1] of panelCues(panel)) {
        if (cue !== "bubblePop") continue;
        const pop = db(volume / BUBBLE_POP);
        const down = db(levelAt(quiet, at) * (panel.sound?.soft ?? 1));
        for (const most of ["middleMost", "phoneMost"] as const)
          expect(
            POP[most] + pop - (place[most] + down),
            `${name} at ${at}`,
          ).toBeGreaterThanOrEqual(20);
      }
    }
  });
  it("a comic plays its places well under what happens on the page", () => {
    for (const id of Object.keys(PLACES) as (keyof typeof PLACES)[])
      bedsOf(id).forEach((bed, i) =>
        expect(bed.volume, id).toBeCloseTo(
          (PLACES[id].beds[i].volume ?? 1) * PLACE_LEVEL,
        ),
      );
  });
  it("each loops for 20 to 40 s, inside its file", () => {
    for (const id of BED_IDS) {
      const {
        loop: { from, to },
        starts,
      } = SOUND_FILES[id];
      expect(to - from, id).toBeGreaterThanOrEqual(20);
      expect(to - from, id).toBeLessThanOrEqual(40);
      expect(from, id).toBeGreaterThan(0);
      expect(m4aSeconds(id), id).toBeGreaterThan(to);
      expect(starts.length, id).toBeGreaterThan(1);
      for (const at of starts) expect(at, id).toBeLessThan(to);
    }
  });
  it("every place is measured, and heard on a phone if it sounds at all", () => {
    expect(Object.keys(LEVELS).sort()).toEqual(Object.keys(PLACES).sort());
    for (const [id, { beds }] of Object.entries(PLACES)) {
      const { phoneMost, peak } = LEVELS[id as keyof typeof LEVELS];
      if (beds.length) expect(phoneMost, id).toBeGreaterThan(-45);
      else expect(phoneMost, id).toBeLessThan(-100);
      expect(peak, id).toBeLessThan(-15);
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
      ...["answer", "answerFar", "twoThroats", "eighthNote", "fawnSits"],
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
        if (PLOT.includes(cue))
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

describe("a page's own sounds lead", () => {
  it("the place is down under every pop, step and event, until it is over", () => {
    for (const { name, panel } of PANELS) {
      const stretches = quietStretches(panel);
      for (const [at, cue, , tuning] of panelCues(panel)) {
        const heard = Math.min(HEARD_MS[cue], stopsAfter(tuning));
        for (const ms of [at - SOUND_LEAD_MS, at, at + heard - 1])
          expect(levelAt(stretches, ms), `${name} ${cue}`).toBeLessThanOrEqual(
            UNDER_SOUND,
          );
      }
    }
    // 6 to 9 dB.
    expect(db(UNDER_SOUND)).toBeLessThan(-6);
    expect(db(UNDER_SOUND)).toBeGreaterThan(-9);
  });
  it("a sound somebody stops is heard until its fade is over", () => {
    expect(stopsAfter()).toBe(Infinity);
    expect(stopsAfter({ cutAfter: 300 })).toBe(300 + DIES_AWAY);
    expect(stopsAfter({ cutAfter: 700, fadeOut: 400 })).toBe(1100);
  });

  it("each cue is heard as long as its recording", () => {
    // (Out of step? npx tsx scripts/sounds/cue-lengths.ts, as it says.)
    for (const [cue, ms] of Object.entries(HEARD_MS)) {
      const files = cueRecordings(cue as keyof typeof COMIC_CUES);
      const longest = Math.max(...files.map(m4aSeconds)) * 1000;
      expect(Math.abs(ms - longest), cue).toBeLessThanOrEqual(5);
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
  it("makes room for a sound at once, and comes back soon after", () => {
    const panel = {
      sound: { place: "shore-tide-in" },
      backdrop: "-",
      ms: 9000,
      actors: [],
    };
    const s = scape();
    s.play({ ...panel, cues: [{ at: 1000, cue: "bump" }] } as ComicPanel);
    vi.advanceTimersByTime(1000 - SOUND_LEAD_MS);
    expect(asked.level).toEqual([[UNDER_SOUND, 0.08]]);
    vi.advanceTimersByTime(SOUND_LEAD_MS + HEARD_MS.bump);
    expect(asked.level.at(-1)).toEqual([1, 0.6]);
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
    expect(asked.level.at(-1)![0]).toBe(UNDER_SOUND); // (a pop at 2400)
    vi.advanceTimersByTime(3000);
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
    const comic = comicById("ch6.square")!;
    expect(comicBeds(comic)).toContain("story-bed-wind");
    expect(comicBeds(comic)).toContain("story-bed-hearth");
  });
});
