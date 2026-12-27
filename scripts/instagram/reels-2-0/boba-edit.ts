/**
 * The 5 Jan Reel: Volt Boba, then the Dash Track (boba-scenes.ts), cut
 * (README.md here). The tortoise trips, drinks, and passes the hare at the
 * last hurdle; the end card in the Plaza's own blue (--pz-act).
 */
import { token } from "../../tiktok/tokens";
import { songFrom } from "./beats";
import { OPENING_FRAMES } from "./openings";
import type { Reel } from "./reel";

/** Frames of each take, and where Terradon crosses the line in the last. */
const TITLE = OPENING_FRAMES,
  /** The next in line steps up. */
  NEXT = 16,
  /** The start is cut into from here: a breath, not two. */
  READY = 10,
  START = 129 - READY,
  TRUCK = 101,
  LAP = 170,
  WINS = 98;

export const BOBA_EDITS: Record<string, Reel> = {
  "boba-5jan": {
    // Over the line on a downbeat of the song's chorus.
    song: {
      track: "pvp",
      from: songFrom("pvp", 16 * 4, TITLE + NEXT + START + TRUCK + WINS),
    },
    hits: [],
    shots: [
      { film: "boba-5jan-opening-window", from: 0, seconds: TITLE / 30 },
      { film: "boba-open", from: TITLE / 30, seconds: NEXT / 30, cut: true },
      {
        film: "boba-start",
        from: READY / 30,
        seconds: START / 30,
        cut: true,
      },
      { film: "boba-truck", from: 0, seconds: TRUCK / 30, cut: true },
      { film: "boba-lap", from: 0, seconds: LAP / 30, cut: true },
    ],
    // In one place, on the grass at the top; the race needs none till it is won.
    lines: [
      { text: "TOO SLOW?", on: [2, 2], after: 2.35, stays: 1.6, top: 272 },
      { text: "GRAB A BOBA.", on: [3, 3], after: 0.25, stays: 1.8, top: 272 },
      // Over the line first: the answer to the first one, on the infield.
      { text: "TOO FAST.", on: [4, 4], after: 3.4, stays: 1.9, top: 1450 },
    ],
    end: { colour: token("--pz-act"), seconds: 2.2 },
  },
};

/** The story with a turn (owner, 26 Dec: "hay hơn nữa thì duyệt"): beaten by a
 *  nose, a boba, past everybody; everybody had one; and Mossloth, strolling
 *  round since the first frame, is first over the line. */
const TALE = { nose: 100, queue: 116, pass: 78, crowd: 72, photo: 190 };
const WON = 73;
const upTo = TALE.nose + TALE.queue + TALE.pass + TALE.crowd;
BOBA_EDITS["boba-5jan-tale"] = {
  // Mossloth's foot over the line on a downbeat.
  song: { track: "pvp", from: songFrom("pvp", 16 * 4, upTo + WON) },
  hits: [],
  shots: [
    {
      film: "boba-tale-opening-window",
      from: 0,
      seconds: OPENING_FRAMES / 30,
    },
    {
      film: "boba-nose",
      from: OPENING_FRAMES / 30,
      seconds: (TALE.nose - OPENING_FRAMES) / 30,
      cut: true,
    },
    { film: "boba-queue", from: 0, seconds: TALE.queue / 30, cut: true },
    { film: "boba-pass", from: 0, seconds: TALE.pass / 30, cut: true },
    { film: "boba-crowd", from: 0, seconds: TALE.crowd / 30, cut: true },
    { film: "boba-photo", from: 0, seconds: TALE.photo / 30, cut: true },
  ],
  lines: [
    { text: "TOO SLOW?", on: [2, 2], after: 0, stays: 0.8, top: 272 },
    { text: "GRAB A BOBA.", on: [2, 2], after: 0.8, stays: 1.4, top: 272 },
    { text: "SO DID EVERYONE.", on: [4, 4], after: 0.8, stays: 1.5, top: 1462 },
    { text: "...MOSSLOTH?!", on: [5, 5], after: 2.9, stays: 1.4, top: 1190 },
    { text: "SLOW AND STEADY.", on: [5, 5], after: 4.4, top: 1190 },
  ],
  end: { colour: token("--pz-act"), seconds: 2.2 },
};

/** The same story, polished (owner, 26 Dec: "giữ kịch bản cũ giữa terradon và
 *  thỏ ok ròi, trao chuốt kịch bản đó thôi"): the race opens in the title's
 *  own window, and the chase is seen step by step. */
const RACE = 156,
  CHASE = 207,
  FIRST = 120;
BOBA_EDITS["boba-race"] = {
  song: { track: "pvp", from: songFrom("pvp", 16 * 4, RACE + TRUCK + FIRST) },
  hits: [],
  shots: [
    { film: "boba-race-opening-window", from: 0, seconds: TITLE / 30 },
    {
      film: "boba-race",
      from: TITLE / 30,
      seconds: (RACE - TITLE) / 30,
      cut: true,
    },
    { film: "boba-truck", from: 0, seconds: TRUCK / 30, cut: true },
    { film: "boba-chase", from: 0, seconds: CHASE / 30, cut: true },
  ],
  lines: [
    { text: "TOO SLOW?", on: [1, 1], after: 1.1, stays: 1.6, top: 272 },
    { text: "GRAB A BOBA.", on: [2, 2], after: 0.25, stays: 1.8, top: 272 },
    { text: "TOO FAST.", on: [3, 3], after: 4.3, stays: 2.1, top: 280 },
  ],
  end: { colour: token("--pz-act"), seconds: 2.2 },
};
