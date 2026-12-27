/** Reel 1, as data (README.md here): the last seconds of a real round of four,
 * then all 18 on four steps. */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { PARADE_BEATS } from "./lineup-layout";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PLAY_FREE, cutsOn, type Reel } from "./reel";
import { ROUND } from "./roster-fights";

/** The last one falls as a new part of the song begins (its 9th bar), and every
 * cut counts from there: nothing else in a real round waits for a beat. */
const WON_ON = Math.round(ROUND.outs[2].at * FPS);
const { until, beats } = cutsOn("pvp-alt", WON_ON);
/** How long the winner stands there, in beats. */
const STANDS = 4;

export const ROSTER_REEL: Reel = opened(
  "1-roster",
  {
    song: { track: "pvp-alt", from: songFrom("pvp-alt", 8 * 4, WON_ON) },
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
      { film: "roster-last", from: OPENS, seconds: until(STANDS), sound: 0 },
      {
        film: "lineup",
        from: 0,
        seconds: beats(STANDS, STANDS + PARADE_BEATS),
        cut: true,
      },
    ],
    lines: [
      // On the bare floor under her: over her stands the water tower.
      {
        text: "3% health.",
        top: 1430,
        on: [0, 0],
        after: ROUND.sliver + 0.1,
        stays: 1.4,
      },
      // Once the last hit's number has risen past it.
      { text: "Still here.", on: [0, 0], after: ROUND.outs[2].at + 0.6 },
      { text: "Pick yours.", on: [1, 1] },
    ],
    end: { colour: token("--el-fire"), seconds: 2.1, cut: true },
  },
  {
    line: ["18 fighters. All cute.", "None chill."],
    focus: 1040,
    colour: token("--el-fire"),
  },
);
