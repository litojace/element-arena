/** Reel 1, as data (README.md here): one match of four, the last one standing,
 * then all 18 on four steps. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { PARADE_BEATS } from "./lineup-layout";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PLAY_FREE, cutsOn, type Reel } from "./reel";
import { KNOCK_OUTS } from "./roster-fights";

/** The first one is out on the song's fourth bar; every cut counts from it. */
const OUT_ON = Math.round(KNOCK_OUTS[0] * FPS);
const { until, beats } = cutsOn("pvp-alt", OUT_ON);
/** The beats from the first knock-out to the line-up. */
const FIGHT = 15;

export const ROSTER_REEL: Reel = opened(
  "1-roster",
  {
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 3 * 4, OUT_ON) },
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
      { film: "roster-hill", from: OPENS, seconds: until(FIGHT), sound: 0 },
      {
        film: "lineup",
        from: 0,
        seconds: beats(FIGHT, FIGHT + PARADE_BEATS),
        cut: true,
      },
    ],
    lines: [
      { text: "Last one standing wins.", on: [0, 0], after: 0.5, stays: 2 },
      { text: "OK. One is chill.", on: [0, 0], after: 6 },
      { text: "Pick yours.", on: [1, 1] },
    ],
    end: { colour: token("--el-fire"), seconds: 2.1, cut: true },
  },
  {
    line: ["18 fighters. All cute.", "None chill."],
    colour: token("--el-fire"),
  },
);
