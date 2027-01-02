// What a story comic is read to (owner, 2 Jan 2027: "mỗi chương có 1 bài
// khác nhau", "ko có những âm thanh làm chìm đi hiệu ứng âm thanh nhỏ riêng
// của truyện"; it replaced "no music in the story" of 31 Dec): one piece a
// chapter, nothing else, and never in the way of a page's sounds.
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMICS, comicById } from "../../apps/client/src/story/comic/comics";
import {
  ComicSoundscape,
  UNDER_NOTE,
  UNDER_SOUND,
  levelAt,
  quietStretches,
} from "../../apps/client/src/story/comic/comic-soundscape";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import { withoutMusic } from "../../apps/client/src/story/comic/music-rests";
import {
  READING_MUSIC,
  musicOf,
} from "../../apps/client/src/story/comic/reading-music";
import { silenceOf } from "../../apps/client/src/story/comic/soundscapes";
import { PLACES } from "../../apps/client/src/story/comic/soundscapes/places";
import { fileSeconds } from "../../scripts/sounds/m4a-seconds";

const STORY = join(__dirname, "../../apps/client/src/story");
const panelOf = (comic: string, page: string) =>
  comicById(comic)!.pages.find((p) => p.id === page)!.panels[0];

/** A comic's panels by their page's id, "-" for each without music. */
function readTo(id: string) {
  const comic = comicById(id)!;
  return comic.pages.flatMap((page) =>
    page.panels.map((panel) => (withoutMusic(panel) ? "-" : page.id)),
  );
}

describe("the pieces", () => {
  it("are one a chapter", () => {
    for (const comic of COMICS) {
      const piece = READING_MUSIC[comic.id.split(".")[0]];
      expect(piece, comic.id).toBeDefined();
      expect(musicOf(comic) ?? piece, comic.id).toBe(piece);
    }
    for (const chapter of Object.keys(READING_MUSIC))
      expect(
        COMICS.some((comic) => comic.id.startsWith(`${chapter}.`)),
        chapter,
      ).toBe(true);
    const files = Object.values(READING_MUSIC).map((m) => m.url);
    expect(new Set(files).size).toBe(files.length);
  });

  it("hold the loop and what an AAC file needs round it", () => {
    for (const [chapter, { loop, url }] of Object.entries(READING_MUSIC)) {
      const file = join(STORY, "music", basename(url));
      expect(loop.from, chapter).toBeGreaterThan(0.2);
      expect(fileSeconds(file) - loop.to, chapter).toBeGreaterThan(0.2);
    }
  });

  it("are the only music: no comic reaches for the game's songs", () => {
    const reaching = readdirSync(join(STORY, "comic"), {
      recursive: true,
      encoding: "utf8",
    })
      .filter((file) => file.endsWith(".ts"))
      .filter((file) =>
        /^import (?!type)[^;]*from "[./]+\/(?:music\/(?!reading-)|music-files|battle-music)/m.test(
          readFileSync(join(STORY, "comic", file), "utf8"),
        ),
      );
    expect(reaching).toEqual([]);
  });

  it("are never under the premiere, which has its own song", () => {
    const player = readFileSync(join(STORY, "premiere/film-player.ts"), "utf8");
    expect(player).toContain("new ComicSoundscape(audio)");
  });
});

describe("a page without music", () => {
  it("is every silent one, and every one the crickets sing on", () => {
    for (const [id, { beds, noMusic }] of Object.entries(PLACES))
      if (beds.some((b) => b.bed === "story-bed-crickets"))
        expect(noMusic, id).toBeTruthy();
    for (const comic of COMICS)
      for (const page of comic.pages)
        for (const panel of page.panels)
          if (silenceOf(panel))
            expect(withoutMusic(panel), `${comic.id} ${page.id}`).toBe(
              silenceOf(panel),
            );
  });

  it("is chapter 1's wait at the well, until the chapter ends", () => {
    expect(readTo("ch1.oneNight").slice(-5)).toEqual([
      "follow-the-water",
      "-",
      "-",
      "-",
      "-",
    ]);
  });

  it("is every one of the finale from its eighth note on", () => {
    // The piece climbs the Keepers' seven notes and never plays the eighth.
    expect(readTo("c8.shy")).toContain("had-it-too");
    for (const comic of COMICS.filter(({ id }) => id.startsWith("c8."))) {
      const heard = readTo(comic.id);
      const note = comic.pages
        .flatMap(({ panels }) => panels)
        .findIndex((p) => p.cues?.some(({ cue }) => cue === "eighthNote"));
      if (note >= 0)
        expect(new Set(heard.slice(note)), comic.id).toEqual(new Set(["-"]));
    }
    for (const comic of ["c8.bump", "c8.evening"])
      expect(musicOf(comicById(comic)!), comic).toBeUndefined();
  });

  it("is one alone among pages without: it would come only to go", () => {
    for (const comic of COMICS) {
      const heard = readTo(comic.id);
      if (heard.length > 1)
        heard.forEach((page, i) => {
          if (page !== "-")
            expect(
              [heard[i - 1] ?? "-", heard[i + 1] ?? "-"],
              `${comic.id} ${page}`,
            ).not.toEqual(["-", "-"]);
        });
    }
  });
});

describe("under a page", () => {
  const reading = {
    play: vi.fn(async () => {}),
    level: vi.fn(),
    leave: vi.fn(),
  };
  const audio = {
    releaseSounds() {},
    beds: { play() {}, level() {} },
    reading,
  };
  /** The level last asked for. */
  const level = () => (reading.level.mock.lastCall?.[0] as number) ?? 1;
  const noisy = panelOf("ch1.planA", "feel-that");
  const night = panelOf("ch1.oneNight", "down-the-well");
  const plain: ComicPanel = { ...noisy, cues: [], sound: {} };
  const TRACK = READING_MUSIC.ch1;
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });
  afterEach(() => void vi.useRealTimers());

  it("comes only when it is told to, and leaves with the comic", () => {
    const page = new ComicSoundscape(audio, TRACK);
    page.play(noisy);
    expect(reading.play).not.toHaveBeenCalled();
    page.startMusic();
    expect(reading.play).toHaveBeenCalledExactlyOnceWith(TRACK);
    page.close();
    expect(reading.leave).toHaveBeenCalledOnce();
  });

  it("goes down with the page's sounds, its notes and its silences", () => {
    const page = new ComicSoundscape(audio, TRACK);
    page.play(noisy);
    const stretches = quietStretches(noisy);
    const seen = new Set<number>();
    for (let at = 0; at < 6000; at += 10) {
      expect(level(), `${at} ms`).toBe(levelAt(stretches, at));
      seen.add(level());
      vi.advanceTimersByTime(10);
    }
    for (const asked of [0, UNDER_NOTE, UNDER_SOUND])
      expect([...seen]).toContain(asked);
  });

  it("is gone on a page without music, and slowly back after it", () => {
    const page = new ComicSoundscape(audio, TRACK);
    page.play(plain);
    page.play(night);
    expect(level()).toBe(0);
    vi.advanceTimersByTime(20_000);
    expect(level()).toBe(0);
    page.play(plain);
    const [to, seconds] = reading.level.mock.lastCall!;
    expect(to).toBeGreaterThan(0);
    expect(seconds).toBeGreaterThan(2);
  });

  it("is the same under a copy of a panel: the stage shows copies", () => {
    // (comic-stage.ts puts each page it makes in the place of the comic's.)
    const page = new ComicSoundscape(audio, TRACK);
    page.play({ ...panelOf("ch1.oneNight", "hummed-back") });
    expect(level()).toBe(0);
    page.play({ ...plain });
    expect(level()).toBe(1);
  });

  it("a comic with none never asks for any", () => {
    const page = new ComicSoundscape(audio);
    page.play(noisy);
    page.startMusic();
    page.close();
    for (const asked of Object.values(reading))
      expect(asked).not.toHaveBeenCalled();
  });
});
