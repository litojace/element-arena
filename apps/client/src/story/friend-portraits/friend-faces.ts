/**
 * The face each champion shows only a friend: its comic portrait
 * (docs/story-server.md, "Friendship"). Drawn over the champion's own part
 * drawings (portrait-figure.ts), in its art units. One row a champion.
 */
import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "../../creature-design";
import {
  blush,
  fill,
  line,
  lookingEye,
  openMouth,
  shiningEye,
} from "./portrait-strokes";

export interface FriendFace {
  /** The square shown: its middle and its side, in art units. */
  view: { x: number; y: number; side: number };
  /** The head's tilt in degrees. */
  tilt?: number;
  /** Replaces the eyes. */
  eyes: string;
  /** Drawn on the head, over what `hide` took away. */
  drawn: string;
  /** Drawings of its own to leave out, by their path (its usual mouth). */
  hide: string[];
  /** Leave out the marks drawn on the head (Pyranda's sweat drop). */
  noMarks?: boolean;
  /** Parts to move, and whether they come in front of the face. */
  parts?: { part: CreaturePart; by: string; front?: boolean }[];
}

/** Shadopus's mask pushed up its brow, cut to its head's own outline. */
const INK_BAND =
  '<path d="M62 63L49 57L54 70Z" fill="#150c2c"/><path d="M65 58Q100 47 135 58L141 71.5Q100 60 59 71.5Z" fill="#150c2c"/>';

export const FRIEND_FACES: Partial<Record<CharacterId, FriendFace>> = {
  // Caught smiling: it looks away and scratches its cheek.
  wombolder: {
    view: { x: 100, y: 99, side: 158 },
    tilt: -7,
    hide: ["M95 113Q100 115 105 113"],
    eyes:
      lookingEye({
        x: 76,
        y: 87,
        w: 8.5,
        h: 9.5,
        ring: "#8a5a2c",
        look: [-0.9, -0.5],
      }) +
      lookingEye({
        x: 124,
        y: 87,
        w: 8.5,
        h: 9.5,
        ring: "#8a5a2c",
        look: [-0.9, -0.5],
      }) +
      line("M66 74Q74 69 84 73", "#4a2f1c", 4.2) +
      line("M116 71Q126 66 134 72", "#4a2f1c", 4.2),
    drawn:
      line("M92 110.5Q102 119 113 109", "#4a2f1c", 2.6) +
      line("M111.5 107.5Q114.5 108.5 115 111", "#4a2f1c", 2) +
      blush(70, 101, 8, 4.6) +
      blush(127, 102, 7, 4.4),
    parts: [
      {
        part: "armR",
        by: "translate(-9 -5) rotate(-190 138 132)",
        front: true,
      },
    ],
  },
  // Brave for once: no sweat drop, a fist up, a grin with one tooth.
  pyranda: {
    view: { x: 102, y: 90, side: 182 },
    tilt: 5,
    hide: [
      "M93.5 111Q96 108.5 98.5 111Q101 113.5 103.5 111Q105.5 109 107 110.5",
    ],
    noMarks: true,
    eyes:
      shiningEye({ x: 79, ring: "#ffb84d" }) +
      shiningEye({ x: 121, ring: "#ffb84d" }) +
      line("M66 77L88 83", "#5a1f10", 4.4) +
      line("M134 77L112 83", "#5a1f10", 4.4),
    drawn:
      openMouth(100, 109, 8, 7) + fill("M93.5 109.4L96 113L98 110Z", "#ffffff"),
    parts: [
      { part: "armL", by: "translate(11 0) rotate(146 67 128)", front: true },
    ],
  },
  // The ink mask pushed up: its real eyes, and a shy smile.
  shadopus: {
    view: { x: 97, y: 89, side: 164 },
    tilt: -4,
    hide: [
      "M91 108Q99 115 108 106.5",
      "M108 106.5l2 -1.6",
      "M60 88Q100 76 140 88L140 102Q100 92 60 102Z",
      "M60 92L50 86L54 96Z",
    ],
    eyes:
      shiningEye({ x: 82, y: 91, w: 11.5, h: 13.5, ring: "#ff5fc4" }) +
      shiningEye({ x: 118, y: 91, w: 11.5, h: 13.5, ring: "#ff5fc4" }),
    drawn:
      INK_BAND +
      line("M93 109Q100 115.5 107 109", "#e6dcff", 2.4) +
      blush(72, 107, 6.5, 3.8) +
      blush(128, 107, 6.5, 3.8),
  },
  // It always leaves first. This time it waits, hand up for a high five.
  tidefin: {
    view: { x: 99, y: 95, side: 174 },
    tilt: 6,
    hide: ["M88 107Q100 117 112 107"],
    eyes:
      shiningEye({ x: 78, w: 11.2, h: 12.6, ring: "#7cf6ff" }) +
      shiningEye({ x: 122, w: 11.2, h: 12.6, ring: "#7cf6ff" }),
    drawn:
      blush(76, 110, 5.5, 3) +
      blush(124, 110, 5.5, 3) +
      openMouth(100, 105, 11, 9.5),
    parts: [
      {
        part: "ears",
        by: "translate(100 84) scale(.76 .84) translate(-100 -84)",
      },
      {
        part: "armL",
        by: "translate(13 0) rotate(138 69 128) translate(69 128) scale(1.2) translate(-69 -128)",
        front: true,
      },
    ],
  },
};
