/**
 * The six Reels of update 2.0, as data (README.md here): each one's shots in
 * order, the lines over them, the song and the end card. Read by draw.ts,
 * edit.ts and sound.spec.ts.
 */
import { token } from "../../tiktok/tokens";
import { beatFrames, songFrom, type Song } from "./beats";
import type { MomentName } from "./game-sound";
import { STOP_BEATS } from "./lineup-layout";
import { FPS } from "./plan";
import { ELEMENTS, EVERY_ELEMENT, type Line } from "./words";

export type Reel = {
  /** The song, and how many seconds into it the Reel starts. */
  song: { track: Song; from: number };
  /**
   * The few game sounds that no fight makes, each on frame `at` of its shot
   * (-1: the end card), its loudest moment against the song's level (dB).
   */
  hits: {
    what: string;
    shot: number;
    at: number;
    sounds: Partial<Record<MomentName, number>>;
    /** Small enough that the song stays as it is under it. */
    soft?: true;
  }[];
  /** Each shot's film (OUT/raw/<film>.mp4), and the part of it that shows. */
  shots: {
    film: string;
    from: number;
    seconds: number;
    cut?: boolean;
    /** Its fight is heard, its loudest moment at this level (as `hits`). */
    sound?: number;
  }[];
  /** The lines, each over the shots `on` (first and last, from 0). */
  lines: (Line & {
    on: [first: number, last: number];
    /** Its film draws it, behind its figures (lineup-picture.py). */
    behind?: true;
  })[];
  /** `cut`: it starts where the last shot's picture already is, no crossfade. */
  end: { colour: string; seconds: number; cut?: boolean };
};

/**
 * A Reel opens on a blow, `BLOW` frames in, on its song's downbeat; its cuts
 * fall on beats counted from there.
 */
const BLOW = 9;
const cutsOn = (song: Song) => {
  const onBeat = (n: number) => Math.round(BLOW + n * beatFrames(song));
  return {
    /** Seconds to beat `n`. */
    until: (n: number) => onBeat(n) / FPS,
    /** Seconds between two beats. */
    beats: (from: number, to: number) => (onBeat(to) - onBeat(from)) / FPS,
  };
};

/** Reel 1: two beats an element. */
const { until, beats } = cutsOn("pvp-alt");
const PARADE = ELEMENTS.length * STOP_BEATS;

/** Reel 2: each boss's blow falls on a bar, two beats after its cut. */
const raid = cutsOn("raid");
/** Every raid scene's first blow lands on this frame of its film (scenes.ts). */
const RAID_BLOW = Math.round(2 * beatFrames("raid"));
const BOSSES = [
  "tidelotl",
  "inkpurr",
  "snoozaku",
  "prismell",
  "storm-twins",
] as const;
/** The beats the first boss stays, each one after, and the last. */
const STAY = { first: 6, each: 4, last: 8 };
const LAST = STAY.first + BOSSES.length * STAY.each;

export const REELS: Record<string, Reel> = {
  "1-roster": {
    // The song's second bar opens as the moon lands.
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 4, BLOW) },
    hits: [
      {
        what: "the line-up comes in",
        shot: 1,
        at: 0,
        sounds: { whoosh: -5 },
        soft: true,
      },
      {
        what: "Play free",
        shot: -1,
        at: 0,
        sounds: { go: 0, knockout: -2 },
      },
    ],
    shots: [
      // From frame 8 of its film: the moon is already on its way down.
      {
        film: "roster-duel",
        from: 8 / FPS,
        seconds: until(6),
        sound: 0,
      },
      { film: "lineup", from: 0, seconds: beats(6, 6 + PARADE), cut: true },
      {
        film: "roster-brawl",
        from: 0,
        seconds: beats(6 + PARADE, 12 + PARADE),
        cut: true,
        sound: 0,
      },
    ],
    lines: [
      {
        text: "Cute? Yes. Chill? Nope.",
        edge: [token("--mode-duel")],
        on: [0, 0],
      },
      {
        text: "18 of them. Pick yours.",
        edge: EVERY_ELEMENT,
        on: [1, 1],
        behind: true,
      },
      {
        text: "Bring friends. Fight them.",
        edge: [token("--mode-ffa")],
        on: [2, 2],
      },
    ],
    end: { colour: token("--el-fire"), seconds: 2.2, cut: true },
  },
  "2-raid-bosses": {
    // Bar 20 is where the song breaks loose: the ram lands on it.
    song: { track: "raid", from: songFrom("raid", 20 * 4, BLOW) },
    hits: [
      {
        what: "Play free",
        shot: -1,
        at: 0,
        sounds: { go: 0, knockout: -2 },
      },
    ],
    shots: [
      {
        film: "raid-cragmuff",
        from: (RAID_BLOW - BLOW) / FPS,
        seconds: raid.until(STAY.first),
        sound: 1,
      },
      ...BOSSES.map((boss, i) => ({
        film: `raid-${boss}`,
        from: 0,
        seconds: raid.beats(
          STAY.first + i * STAY.each,
          STAY.first + (i + 1) * STAY.each,
        ),
        cut: true,
        // The twins' warning calls louder than their cymbals.
        sound: boss === "storm-twins" ? 4 : 0,
      })),
      {
        film: "raid-lumiwick",
        from: 0,
        seconds: raid.beats(LAST, LAST + STAY.last),
        cut: true,
        sound: 1,
      },
    ],
    lines: [
      {
        text: "Tiny team. Big problem.",
        edge: [token("--mode-raids")],
        on: [0, 0],
      },
      {
        text: "7 giant bosses. Bring snacks.",
        edge: [token("--mode-raids")],
        on: [1, 5],
      },
      {
        text: "Go solo, or grab 3 friends.",
        edge: [token("--mode-raids")],
        on: [6, 6],
      },
    ],
    end: { colour: token("--mode-raids"), seconds: 2.2, cut: true },
  },
};
