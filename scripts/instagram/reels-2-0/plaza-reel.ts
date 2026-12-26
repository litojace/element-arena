/**
 * Reel 4: a day off in the Plaza (plaza-scenes.ts), from noon to night. The
 * Plaza has no sounds of its own in the game, only the Lobby's song.
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { PLAY_FREE, cutsOn, type Reel } from "./reel";

/** The ball crosses the line on this frame of its film. */
const GOAL = 10;
/** Where the Lobby's song breaks loose: its bar 16. */
const LOUD = 16 * 4;
const { until, beats } = cutsOn("lobby", GOAL);

export const PLAZA_REEL: Reel = {
  song: { track: "lobby", from: songFrom("lobby", LOUD, GOAL) },
  hits: [PLAY_FREE],
  shots: [
    { film: "plaza-goal", from: 0, seconds: until(5) },
    { film: "plaza-race", from: 0, seconds: beats(5, 11), cut: true },
    { film: "plaza-orbs", from: 0, seconds: beats(11, 15), cut: true },
    { film: "plaza-dance", from: 0, seconds: beats(15, 21), cut: true },
  ],
  lines: [
    { text: "Fighters. On their day off.", on: [0, 0], stays: 2.4 },
    { text: "Race you!", on: [1, 1], stays: 1.6 },
    { text: "Raining orbs? Run!", on: [2, 2], stays: 1.8 },
    { text: "Dance till the next fight.", on: [3, 3], stays: 2.4 },
  ],
  end: { colour: token("--el-nature"), seconds: 2.2 },
};
