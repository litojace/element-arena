// The chapter's tune in its comics and under its map (comic-music.ts,
// world/map-tune.ts; docs/story-audio/direction.md): it goes on from page to
// page, and turns only where the scene does.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { tuneOf, type Mood } from "../../apps/client/src/music/chapter-tunes";
import type { StoryTune } from "../../apps/client/src/music/tune-player";
import {
  ComicMusic,
  moodBefore,
  openingMood,
  tuneStretches,
} from "../../apps/client/src/story/comic/comic-music";
import {
  pick,
  startReading,
  stepBack,
  stepOn,
  waitsForReply,
  type ReaderState,
} from "../../apps/client/src/story/comic/comic-reader";
import { panelMs } from "../../apps/client/src/story/comic/comic-timing";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { COMICS, comicById } from "../../apps/client/src/story/comic/comics";
import {
  UNDER_NOTE,
  levelAt,
} from "../../apps/client/src/story/comic/giving-way";
import { inKey } from "../../apps/client/src/story/comic/cues/pitches";
import { MapTune } from "../../apps/client/src/story/world/map-tune";

const WITH_TUNE = COMICS.filter((c) => tuneOf(c.id.split(".")[0]));
const words = (key: string) =>
  (MESSAGES.en as Record<string, string>)[key] ?? key;

/** A tune that writes down what it is asked. */
function listen(playing?: "one") {
  const log: string[] = [];
  const levels: number[] = [];
  const tune = {
    tune: playing as StoryTune["tune"],
    play(id: "one", mood: Mood) {
      if (this.tune === id) return this.mood(mood);
      this.tune = id;
      log.push(`play ${id} ${mood}`);
    },
    mood: (mood: Mood) => {
      if (log.at(-1) !== mood) log.push(mood);
    },
    level: (level: number) => void levels.push(level),
    end(quiet?: boolean) {
      this.tune = undefined;
      log.push(quiet ? "end quietly" : "end");
    },
  };
  return { tune, log, levels };
}

/** The next panel, with the `answer`th reply where one is asked for. */
function readOn(comic: Comic, s: ReaderState, answer = 0): ReaderState {
  if (!waitsForReply(comic, s)) return stepOn(comic, s);
  const replies = comic.pages[s.page].replies!;
  return pick(comic, s, replies[Math.min(answer, replies.length - 1)].id);
}

/** Each stretch of a mood as Auto reads a comic, s; `answer`: which reply. */
function moods(comic: Comic, answer: number) {
  const out: { mood: Mood; seconds: number }[] = [
    { mood: openingMood(comic), seconds: 0 },
  ];
  let s = startReading();
  while (!s.done) {
    const page = comic.pages[s.page];
    const panel = page.panels[s.shown - 1];
    const ms = panelMs(panel, words);
    const music = panel.sound?.music;
    const at = music?.at ?? 0;
    out.at(-1)!.seconds += (music ? at : ms) / 1000;
    if (music) {
      const seconds = (ms - at) / 1000;
      if (music.mood === out.at(-1)!.mood) out.at(-1)!.seconds += seconds;
      else out.push({ mood: music.mood, seconds });
    }
    s = readOn(comic, s, answer);
  }
  return out.filter((m) => m.seconds > 0);
}

describe("the moods of a chapter's comics", () => {
  it("trouble lasts 15 s or more, whatever is answered", () => {
    expect(WITH_TUNE.length).toBeGreaterThan(0);
    for (const comic of WITH_TUNE)
      for (const answer of [0, 1])
        for (const { mood, seconds } of moods(comic, answer))
          if (mood === "trouble")
            expect(seconds, comic.id).toBeGreaterThanOrEqual(15);
  });
  it("every turn says why, and falls inside its panel", () => {
    for (const comic of COMICS)
      for (const page of comic.pages)
        for (const panel of page.panels) {
          const music = panel.sound?.music;
          if (!music) continue;
          expect(music.why.length, `${comic.id} ${page.id}`).toBeGreaterThan(9);
          expect(music.at ?? 0).toBeLessThan(panel.ms);
        }
  });
  it("chapter 1 opens in silence, and its music comes out of the KRUMP", () => {
    const comic = comicById("ch1.opening")!;
    expect(openingMood(comic)).toBe("silent");
    const [silent, calm, ...rest] = moods(comic, 0);
    expect([silent.mood, calm.mood, rest]).toEqual(["silent", "calm", []]);
    const krump = comic.pages.find((p) => p.id === "burst")!.panels[0];
    expect(krump.sound!.music!.at).toBeGreaterThan(
      krump.cues!.find((c) => c.cue === "burst")!.at,
    );
  });
});

describe("following the reader", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const opening = comicById("ch1.opening")!;
  const planA = comicById("ch1.planA")!;
  /** Read on to `page`, playing each panel on the way. */
  const readTo = (comic: Comic, music: ComicMusic, page: string) => {
    let s = startReading();
    let heard = music.play(s);
    while (comic.pages[s.page].id !== page) {
      vi.advanceTimersByTime(10_000);
      s = readOn(comic, s);
      heard = music.play(s);
    }
    return { s, heard };
  };

  it("opened from the map, the tune goes on and stays when it closes", () => {
    const { tune, log } = listen("one");
    const music = new ComicMusic(planA, tune);
    expect(music.play(startReading())).toBe(true);
    music.close();
    expect(log).toEqual(["calm"]);
    expect(tune.tune).toBe("one");
  });
  it("opened without the map, it starts the tune and ends it", () => {
    const { tune, log } = listen();
    new ComicMusic(planA, tune).close();
    expect(log).toEqual(["play one calm", "end"]);
  });
  it("a turn comes at its moment, at once on a tap, and never after a close", () => {
    const { tune, log } = listen("one");
    const music = new ComicMusic(opening, tune);
    expect(readTo(opening, music, "wake").heard).toBe(false);
    expect(log).toEqual(["silent"]);
    // (Music comes in it: no bed under the burst.)
    expect(readTo(opening, music, "burst").heard).toBe(true);
    vi.advanceTimersByTime(799);
    expect(log).toEqual(["silent"]);
    vi.advanceTimersByTime(1);
    expect(log).toEqual(["silent", "calm"]);
    readTo(opening, music, "burst");
    music.hurry();
    expect(log.at(-1)).toBe("calm");
    readTo(opening, music, "burst");
    music.close();
    const asked = log.length;
    vi.advanceTimersByTime(5000);
    expect(log).toHaveLength(asked);
  });
  it("a step back brings the page's own mood back", () => {
    let s: ReaderState = startReading();
    while (planA.pages[s.page].id !== "softly") s = readOn(planA, s);
    expect(moodBefore(planA, readOn(planA, s))).toBe("trouble");
    expect(moodBefore(planA, s)).toBe("calm");
    const { tune, log } = listen("one");
    const music = new ComicMusic(planA, tune);
    music.play(s);
    expect(log.at(-1)).toBe("trouble");
    music.play(stepBack(planA, s));
    expect(log.at(-1)).toBe("calm");
  });
  it("a chapter without a tune is left as it is", () => {
    const { tune, log } = listen();
    const music = new ComicMusic(comicById("ch6.square")!, tune);
    expect(music.play(startReading())).toBe(false);
    music.close();
    expect(log).toEqual([]);
  });
  it("sinks under a note, never to nothing, and ends each comic at its level", () => {
    const hum = planA.pages
      .flatMap((p) => p.panels)
      .find((panel) => panel.cues?.some((c) => c.cue === "hum"))!;
    const { at } = hum.cues!.find((c) => c.cue === "hum")!;
    // Down, but heard: at a place's level under a note it was as good as cut.
    expect(levelAt(tuneStretches(hum), at + 100)).toBe(0.4);
    for (const comic of WITH_TUNE)
      for (const panel of comic.pages.flatMap((p) => p.panels))
        for (const { level } of tuneStretches(panel))
          // Within 12 dB of itself, but for a hush the page asks for.
          expect(level, comic.id).toBeGreaterThanOrEqual(
            panel.sound?.hush ? UNDER_NOTE : 0.25,
          );
    const { tune, levels } = listen("one");
    const music = new ComicMusic(planA, tune);
    music.play(startReading());
    music.close();
    expect(levels.at(-1)).toBe(1);
  });
});

describe("under the map", () => {
  const map = (playing?: "one") => {
    const { tune, log } = listen(playing);
    return { map: new MapTune(tune), tune, log };
  };
  it("plays the chapter's tune, and looking round the world doesn't cut it", () => {
    const { map: m, log } = map();
    m.shows({ chapter: "c1", trail: false, waiting: null });
    m.shows({ chapter: "c2", trail: false, waiting: null });
    m.shows({ chapter: "c1", trail: true, waiting: "ch1.planA" });
    expect(log).toEqual(["play one calm", "calm"]);
  });
  it("a trail without a tune has the Lobby's song", () => {
    const { map: m, log } = map("one");
    m.shows({ chapter: "c2", trail: true, waiting: null });
    expect(log).toEqual(["end"]);
  });
  it("waits in silence for the comic that opens in silence", () => {
    const { map: m, log } = map();
    m.shows({ chapter: "c1", trail: true, waiting: "ch1.opening" });
    expect(log).toEqual(["play one silent"]);
  });
  it("a stage takes it out quietly; the way back ends it", () => {
    const { map: m, log } = map("one");
    m.toFight();
    m.toFight();
    m.leave();
    expect(log).toEqual(["end quietly", "end"]);
  });
});

it("the plot's sounds are moved into the tune's key, a panel's own pitch on top", () => {
  expect(inKey("hum").semitones).toBeCloseTo(-1.62);
  expect(inKey("mm", { semitones: 5, cutAfter: 160 })).toEqual({
    semitones: 5 - 3.53,
    cutAfter: 160,
  });
  expect(inKey("burst", { semitones: 1 })).toEqual({ semitones: 1 });
});
