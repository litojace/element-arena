/**
 * The six Reels of update 2.0, as data (README.md here): each one's shots in
 * order, the lines over them, the song and the end card. Read by draw.ts,
 * edit.ts and sound.spec.ts.
 */
import { token } from "../../tiktok/tokens";
import { onBeats, songFrom } from "./beats";
import { CHAMPION_REELS } from "./champion-reels";
import { STOP_BEATS } from "./lineup-layout";
import { opened } from "./opened";
import { FPS } from "./plan";
import { PLAZA_REEL } from "./plaza-reel";
import { BLOW, PLAY_FREE, cutsOn, type Reel } from "./reel";
import { ROSTER_FIGHTS } from "./roster-fights";
import { ELEMENTS } from "./words";

/** Reel 1: two beats an element. */
const { until, beats } = cutsOn("pvp-alt");
const PARADE = ELEMENTS.length * STOP_BEATS;
const { blow: moonLands } = ROSTER_FIGHTS["roster-open"];

/**
 * Reel 2: each boss's fight from this second of its film, for so many beats.
 * Each blow falls on a beat of the song, or halfway between two.
 */
const BOSS_SHOTS: {
  film: string;
  from: number;
  beats: number;
  /** Its loudest moment against the song's level (dB), if not 0. */
  sound?: number;
}[] = [
  // Its bonk opens the Reel, well under its last thunder: the shot is raised.
  { film: "cragmuff-charge", from: 0.243, beats: 9, sound: 3 },
  { film: "tidelotl-dive", from: 0, beats: 7 },
  { film: "inkpurr-pulse", from: 0, beats: 7 },
  { film: "snoozaku-stars", from: 0, beats: 7 },
  // Out before the wraith swings again, hidden by the shell.
  { film: "prismell-lance", from: 0.233, beats: 5 },
  { film: "storm-twins-clap", from: 0, beats: 6 },
  { film: "lumiwick-fire", from: 0, beats: 8 },
];
const bossSeconds = onBeats(
  "raid",
  BOSS_SHOTS.map((shot) => shot.beats),
);

export const REELS: Record<string, Reel> = {
  "1-roster": opened(
    "1-roster",
    {
      // The song's fourth bar opens as the moon lands.
      song: { track: "pvp-alt", from: songFrom("pvp-alt", 3 * 4, BLOW) },
      hits: [
        {
          what: "the line-up comes in",
          shot: 1,
          at: 0,
          sounds: { whoosh: -5 },
          soft: true,
        },
        PLAY_FREE,
      ],
      shots: [
        // Its moon lands BLOW into the shot.
        {
          film: "roster-open",
          from: moonLands - BLOW / FPS,
          seconds: until(6),
          sound: 0,
        },
        { film: "lineup", from: 0, seconds: beats(6, 6 + PARADE), cut: true },
        {
          film: "roster-brawl",
          from: 0,
          seconds: beats(6 + PARADE, 14 + PARADE),
          cut: true,
          sound: 0,
        },
      ],
      lines: [
        { text: "18 of them. Pick yours.", on: [1, 1] },
        { text: "Bring friends. Fight them.", on: [2, 2] },
      ],
      end: { colour: token("--el-fire"), seconds: 2.1, cut: true },
    },
    {
      line: ["18 fighters. All cute.", "None chill."],
      colour: token("--el-fire"),
    },
  ),
  "2-raid-bosses": {
    // Bar 20 is where the song breaks loose: the ram meets the stone on it,
    // two beats in.
    song: {
      track: "raid",
      from: songFrom("raid", 20 * 4 - 2, 0),
    },
    hits: [PLAY_FREE],
    shots: BOSS_SHOTS.map(({ film, from, sound = 0 }, i) => ({
      film,
      from,
      seconds: bossSeconds[i],
      cut: i > 0,
      sound,
    })),
    lines: [
      {
        text: "Tiny team. Big problem.",
        on: [0, 0],
        stays: 1.15,
      },
      {
        text: "7 giant bosses. Bring snacks.",
        on: [1, 1],
        stays: 1.6,
      },
      {
        text: "Go solo, or grab 3 friends.",
        on: [6, 6],
        stays: 1.6,
      },
    ],
    end: { colour: token("--mode-raids"), seconds: 2.2, cut: true },
  },
  "4-plaza": PLAZA_REEL,
  ...CHAMPION_REELS,
};
