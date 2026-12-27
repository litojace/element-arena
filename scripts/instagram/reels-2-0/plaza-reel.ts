/**
 * Reel 4: a day off in the Plaza (plaza-scenes.ts), from noon to night, to the
 * Lobby's song. The pitch and the pond are heard as the game plays them (plaza-heard.ts).
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { opened } from "./opened";
import { OPENS } from "./openings";
import { FPS } from "./plan";
import { PLAZA_SCENES } from "./plaza-scenes";
import { PLAY_FREE, cutsOn, type Reel } from "./reel";

/** When it is scored (s into the shot). */
const GOAL = PLAZA_SCENES["plaza-goal"].blow! - OPENS;
/** The ball crosses the line on this frame of the shot. */
const SCORED = Math.round(GOAL * FPS);
/** Where the Lobby's song breaks loose: its bar 16. */
const LOUD = 16 * 4;
const { until, beats } = cutsOn("lobby", SCORED);

export const PLAZA_REEL: Reel = opened(
  "4-plaza",
  {
    song: { track: "lobby", from: songFrom("lobby", LOUD, SCORED) },
    hits: [PLAY_FREE],
    shots: [
      { film: "plaza-goal", from: OPENS, seconds: until(2), sound: 0 },
      { film: "plaza-race", from: 0, seconds: beats(2, 9), cut: true },
      { film: "plaza-orbs", from: 0, seconds: beats(9, 15), cut: true },
      {
        film: "plaza-pond",
        from: 0,
        seconds: beats(15, 23),
        cut: true,
        sound: 0,
      },
      { film: "plaza-dance", from: 0, seconds: beats(23, 29), cut: true },
    ],
    lines: [
      { text: "Fighters. On their day off.", on: [0, 0], stays: 2.1 },
      { text: "Race you!", on: [1, 1], stays: 1.2 },
      { text: "Last orb? Run!", on: [2, 2], stays: 1.1 },
      { text: "Or just fish.", on: [3, 3], stays: 1.5 },
      { text: "Is that a teapot?", on: [3, 3], after: 2.3, stays: 2.1 },
      { text: "Dance till the next fight.", on: [4, 4], stays: 2.4 },
    ],
    end: { colour: token("--el-nature"), seconds: 2.2 },
  },
  {
    name: "The Plaza",
    line: ["Where fighters hang out", "between fights."],
    focus: 1010,
    colour: token("--el-nature"),
  },
);
